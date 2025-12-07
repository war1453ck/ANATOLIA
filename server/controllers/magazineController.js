const { validationResult } = require('express-validator');
const path = require('path');
const fs = require('fs');
const fsp = fs.promises;
const { v4: uuid } = require('uuid');
const { PrismaClient } = require('@prisma/client');
const { convertPdfToImages } = require('../helpers/pdfToImage');

const prisma = new PrismaClient();
const MAGAZINE_ROOT = path.join(__dirname, '..', 'storage', 'magazines');
const ASSET_BASE = process.env.ASSET_BASE_URL ? process.env.ASSET_BASE_URL.replace(/\/$/, '') : '';

async function removeIfExists(targetPath) {
  if (!targetPath) return;
  await fsp.rm(targetPath, { recursive: true, force: true });
}

async function unlinkFile(filePath) {
  if (!filePath) return;
  await fsp.unlink(filePath).catch(() => {});
}

function buildPageUrl(magazineId, pageNumber) {
  const relative = `/api/magazines/${magazineId}/pages/${pageNumber}`;
  return ASSET_BASE ? `${ASSET_BASE}${relative}` : relative;
}

function serializeMagazine(magazine) {
  return {
    id: magazine.id,
    title: magazine.title,
    month: magazine.month,
    year: magazine.year,
    pageCount: magazine.pageCount,
    createdAt: magazine.createdAt,
    coverImageUrl: buildPageUrl(magazine.id, 1),
    pages: magazine.pages
      ? magazine.pages.map((page) => ({
          pageNumber: page.pageNumber,
          url: buildPageUrl(magazine.id, page.pageNumber)
        }))
      : undefined
  };
}

async function uploadMagazine(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    await unlinkFile(req.file?.path);
    return res.status(400).json({ errors: errors.array() });
  }

  if (!req.file) {
    return res.status(400).json({ message: 'PDF file is required' });
  }

  const { title, month, year, magazineId } = req.body;
  const folderKey = uuid();
  const workingDir = path.join(MAGAZINE_ROOT, folderKey);
  const uploadedPdfPath = req.file.path;

  try {
    const conversion = await convertPdfToImages(uploadedPdfPath, workingDir);
    const storedPdfPath = path.join(workingDir, 'source.pdf');
    await fsp.rename(uploadedPdfPath, storedPdfPath);

    const relativeCover = path.relative(MAGAZINE_ROOT, conversion.coverImagePath);
    const relativePdf = path.relative(MAGAZINE_ROOT, storedPdfPath);
    const pagePayload = conversion.pagePaths.map((pagePath, index) => ({
      pageNumber: index + 1,
      imagePath: path.relative(MAGAZINE_ROOT, pagePath)
    }));

    let magazine;
    if (magazineId) {
      const id = Number(magazineId);
      const existing = await prisma.magazine.findUnique({ where: { id } });
      if (!existing) {
        await removeIfExists(workingDir);
        return res.status(404).json({ message: 'Magazine not found' });
      }

      await prisma.page.deleteMany({ where: { magazineId: id } });
      await removeIfExists(path.join(MAGAZINE_ROOT, existing.assetFolder));

      magazine = await prisma.magazine.update({
        where: { id },
        data: {
          title,
          month: Number(month),
          year: Number(year),
          coverImage: relativeCover,
          pageCount: conversion.pageCount,
          assetFolder: folderKey,
          pdfPath: relativePdf,
          pages: {
            create: pagePayload
          }
        },
        include: { pages: { orderBy: { pageNumber: 'asc' } } }
      });
    } else {
      magazine = await prisma.magazine.create({
        data: {
          title,
          month: Number(month),
          year: Number(year),
          coverImage: relativeCover,
          pageCount: conversion.pageCount,
          assetFolder: folderKey,
          pdfPath: relativePdf,
          pages: {
            create: pagePayload
          }
        },
        include: { pages: { orderBy: { pageNumber: 'asc' } } }
      });
    }

    return res.status(magazineId ? 200 : 201).json(serializeMagazine(magazine));
  } catch (error) {
    await removeIfExists(workingDir);
    await unlinkFile(uploadedPdfPath);
    // eslint-disable-next-line no-console
    console.error('Upload failed', error);
    return res.status(500).json({ message: 'Failed to process magazine upload' });
  }
}

async function listMagazines(req, res) {
  const rawPage = Number(req.query.page);
  const page = rawPage && rawPage > 0 ? rawPage : 1;
  const rawLimit = Number(req.query.limit);
  const limit = rawLimit && rawLimit > 0 ? Math.min(rawLimit, 100) : 9;
  const skip = (page - 1) * limit;
  const where = {};

  if (req.query.year) {
    where.year = Number(req.query.year);
  }
  if (req.query.month) {
    where.month = Number(req.query.month);
  }

  try {
    const [magazines, total] = await Promise.all([
      prisma.magazine.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' }
      }),
      prisma.magazine.count({ where })
    ]);

    return res.json({
      data: magazines.map(serializeMagazine),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Fetch magazines failed', error);
    return res.status(500).json({ message: 'Unable to fetch magazines' });
  }
}

async function getMagazineById(req, res) {
  const id = Number(req.params.id);

  try {
    const magazine = await prisma.magazine.findUnique({
      where: { id },
      include: { pages: { orderBy: { pageNumber: 'asc' } } }
    });

    if (!magazine) {
      return res.status(404).json({ message: 'Magazine not found' });
    }

    return res.json(serializeMagazine(magazine));
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Fetch magazine failed', error);
    return res.status(500).json({ message: 'Unable to fetch magazine' });
  }
}

async function deleteMagazine(req, res) {
  const id = Number(req.params.id);

  try {
    const magazine = await prisma.magazine.delete({ where: { id } });
    await removeIfExists(path.join(MAGAZINE_ROOT, magazine.assetFolder));
    return res.json({ message: 'Magazine deleted' });
  } catch (error) {
    if (error.code === 'P2025') {
      return res.status(404).json({ message: 'Magazine not found' });
    }
    // eslint-disable-next-line no-console
    console.error('Delete magazine failed', error);
    return res.status(500).json({ message: 'Unable to delete magazine' });
  }
}

async function getMagazinePage(req, res) {
  const id = Number(req.params.id);
  const pageNumber = Number(req.params.pageNumber);

  try {
    const pageRecord = await prisma.page.findFirst({
      where: { magazineId: id, pageNumber }
    });

    if (!pageRecord) {
      return res.status(404).json({ message: 'Page not found' });
    }

    const filePath = path.join(MAGAZINE_ROOT, pageRecord.imagePath);
    return res.sendFile(filePath, {
      headers: {
        'Cache-Control': 'public, max-age=31536000'
      }
    });
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Serve page failed', error);
    return res.status(500).json({ message: 'Unable to fetch page' });
  }
}

module.exports = {
  uploadMagazine,
  listMagazines,
  getMagazineById,
  deleteMagazine,
  getMagazinePage
};

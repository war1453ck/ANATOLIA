const fs = require('fs').promises;
const path = require('path');
const pdfPoppler = require('pdf-poppler');

async function convertPdfToImages(pdfPath, outputDir) {
  await fs.mkdir(outputDir, { recursive: true });

  const options = {
    format: 'png',
    out_dir: outputDir,
    out_prefix: 'page',
    page: null,
    scale: 1024
  };

  await pdfPoppler.convert(pdfPath, options);

  const files = await fs.readdir(outputDir);
  const pageFiles = files
    .filter((file) => file.startsWith('page'))
    .sort((a, b) => {
      const pageA = Number(a.replace(/[^0-9]/g, ''));
      const pageB = Number(b.replace(/[^0-9]/g, ''));
      return pageA - pageB;
    })
    .map((file) => path.join(outputDir, file));

  if (!pageFiles.length) {
    throw new Error('PDF conversion produced no pages');
  }

  return {
    pageCount: pageFiles.length,
    pagePaths: pageFiles,
    coverImagePath: pageFiles[0]
  };
}

module.exports = { convertPdfToImages };

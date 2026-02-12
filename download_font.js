const fs = require('fs');
const https = require('https');

const fontUrl = 'https://cdnjs.cloudflare.com/ajax/libs/pdfmake/0.1.66/fonts/Roboto/Roboto-Regular.ttf';
const outputPath = './src/app/lib/robotoRegular.ts';

console.log(`Downloading font from ${fontUrl}...`);

https.get(fontUrl, (res) => {
    const data = [];

    res.on('data', (chunk) => {
        data.push(chunk);
    });

    res.on('end', () => {
        const buffer = Buffer.concat(data);
        const base64 = buffer.toString('base64');
        const tsContent = `export const robotoRegular = "${base64}";`;

        fs.writeFileSync(outputPath, tsContent);
        console.log(`Font saved to ${outputPath}`);
    });

}).on('error', (err) => {
    console.error('Error downloading font:', err);
    process.exit(1);
});

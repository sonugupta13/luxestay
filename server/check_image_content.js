const https = require('https');
const fs = require('fs');

const url = "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80";

https.get(url, (res) => {
  console.log('Status Code:', res.statusCode);
  console.log('Headers:', res.headers);
  
  const file = fs.createWriteStream("butter_chicken.jpg");
  res.pipe(file);
  
  file.on('finish', () => {
    file.close();
    console.log('Download Completed. File size:', fs.statSync("butter_chicken.jpg").size);
  });
}).on('error', (e) => {
  console.error('Error:', e);
});

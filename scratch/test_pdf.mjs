import { Storage } from '@google-cloud/storage';
import pdf from 'pdf-parse-new';

async function main() {
  const storage = new Storage();
  const bucketName = 'girs-legal';
  const fileName = 'preguntas_respuestas_asistente_girs.pdf';
  
  console.log(`Downloading gs://${bucketName}/${fileName}...`);
  try {
    const [fileContent] = await storage.bucket(bucketName).file(fileName).download();
    console.log(`Downloaded ${fileContent.length} bytes. Parsing PDF...`);
    
    const data = await pdf(fileContent);
    console.log('PDF info:', data.info);
    console.log('PDF pages:', data.numpages);
    console.log('PDF text preview (first 1000 chars):');
    console.log(data.text.substring(0, 1000));
  } catch (err) {
    console.error('Error:', err);
  }
}

main();

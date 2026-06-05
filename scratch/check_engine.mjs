import { GoogleAuth } from 'google-auth-library';

const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });
const client = await auth.getClient();

const docName = 'projects/693924722323/locations/global/collections/default_collection/dataStores/ds-girs-legal-metadata_1772051685472/branches/0/documents/preguntas_respuestas_asistente_girs';

// Test: Fetch processed (parsed) document content
console.log('--- Fetching processed document ---');
const url = `https://discoveryengine.googleapis.com/v1alpha/${docName}:getProcessedDocument?processedDocumentType=PARSED_DOCUMENT`;
try {
  const res = await client.request({ url });
  const data = res.data;
  
  // Check if there's text content in the parsed document
  if (data.document?.derivedStructData) {
    console.log('derivedStructData keys:', Object.keys(data.document.derivedStructData));
  }
  
  // The parsed document may have chunks or content
  if (data.chunks) {
    console.log('Number of chunks:', data.chunks.length);
    console.log('First chunk:', JSON.stringify(data.chunks[0], null, 2).substring(0, 500));
  }
  
  // Full response (truncated)
  const fullJson = JSON.stringify(data, null, 2);
  console.log('Full response (first 3000 chars):', fullJson.substring(0, 3000));
  if (fullJson.length > 3000) {
    console.log('...truncated, total length:', fullJson.length);
  }
} catch (e) {
  console.error('ERROR:', e.response?.data?.error?.message || e.message);
  
  // Try v1 instead of v1alpha
  console.log('\n--- Trying v1 API ---');
  const url2 = `https://discoveryengine.googleapis.com/v1/${docName}:getProcessedDocument?processedDocumentType=PARSED_DOCUMENT`;
  try {
    const res2 = await client.request({ url: url2 });
    const fullJson2 = JSON.stringify(res2.data, null, 2);
    console.log('v1 response (first 3000 chars):', fullJson2.substring(0, 3000));
  } catch (e2) {
    console.error('v1 ERROR:', e2.response?.data?.error?.message || e2.message);
  }
}

import { z } from 'zod';
import { FunctionTool } from '@google/adk';
import { SearchServiceClient } from '@google-cloud/discoveryengine';
import { Storage } from '@google-cloud/storage';

const searchClient = new SearchServiceClient();
const storage = new Storage();

interface SearchField {
  stringValue?: string;
}

interface SearchStruct {
  fields?: Record<string, SearchField>;
}

interface ValueWrapper {
  structValue?: SearchStruct;
  stringValue?: string;
}

interface ListValueWrapper {
  listValue?: {
    values?: ValueWrapper[];
  };
}

interface DerivedStructData {
  fields?: {
    extractive_segments?: ListValueWrapper;
    extractive_answers?: ListValueWrapper;
    snippets?: ListValueWrapper;
    link?: SearchField;
    title?: SearchField;
  };
}

interface DocumentData {
  derivedStructData?: DerivedStructData;
}

interface SearchResult {
  document?: DocumentData;
}

export const normativasGirsTool = new FunctionTool({
  name: 'Normativas_GIRS',
  description:
    'Busca normativas sobre la Gestión Integral de Residuos y Desechos Sólidos (GIRS).',
  parameters: z.object({
    searchQuery: z.string().describe('Término de búsqueda.'),
    municipio: z
      .string()
      .optional()
      .describe('Municipio para filtrar normativas locales.'),
  }),
  execute: async (input: Record<string, unknown>) => {
    try {
      const projectId = process.env.GOOGLE_CLOUD_PROJECT;
      if (!projectId) {
        return {
          success: false,
          message: 'GOOGLE_CLOUD_PROJECT no está configurado.',
        };
      }

      const location = 'global';
      const collection = 'default_collection';
      const dataStoreId = 'ds-girs-legal-metadata_1772051685472';
      const servingConfig = 'default_search';

      const servingConfigPath =
        searchClient.projectLocationCollectionDataStoreServingConfigPath(
          projectId,
          location,
          collection,
          dataStoreId,
          servingConfig,
        );

      const searchQuery =
        typeof input.searchQuery === 'string' ? input.searchQuery : '';
      const municipio =
        typeof input.municipio === 'string' ? input.municipio : undefined;

      const filter = municipio ? `municipio: ANY("${municipio}")` : '';

      // Removed contentSearchSpec due to Discovery Engine Standard Edition restrictions
      const request = {
        servingConfig: servingConfigPath,
        query: searchQuery,
        filter: filter,
        pageSize: 3,
      };

      const [results] = await searchClient.search(request);

      if (!results || results.length === 0) {
        return { success: true, context: 'No se encontraron resultados.' };
      }

      const topResults = (results as SearchResult[]).slice(0, 3);

      const contextPromises = topResults.map(async (result) => {
        let text = '';
        const derivedData = result.document?.derivedStructData?.fields;

        // Try standard fields first if available
        const segments = derivedData?.extractive_segments?.listValue?.values;
        if (segments && segments.length > 0) {
          text = segments
            .map(
              (seg) =>
                seg.structValue?.fields?.content?.stringValue ||
                seg.stringValue ||
                '',
            )
            .filter(Boolean)
            .join('\n');
        }

        const link = derivedData?.link?.stringValue || 'Sin enlace';
        const title = derivedData?.title?.stringValue || '';

        // Standard Edition Fallback: Download PDF from GCS and parse text natively
        if (!text && link.startsWith('gs://') && link.endsWith('.pdf')) {
          try {
            const bucketName = link.split('/')[2];
            const fileName = link.split('/').slice(3).join('/');
            const [fileContent] = await storage
              .bucket(bucketName)
              .file(fileName)
              .download();
            const req = eval('require');
            const pdf = req('pdf-parse-new');
            const data = await pdf(fileContent);
            // Limit the length to avoid exceeding context window (8000 chars ~ 2000 tokens)
            text = data.text ? data.text.substring(0, 8000) : '';
          } catch (err) {
            console.error(`Error procesando PDF ${link}:`, err);
            text = 'Error procesando el contenido del PDF.';
          }
        }

        return `${title ? 'Título: ' + title + '\n' : ''}Contenido: ${text}\nFuente: ${link}`;
      });

      const contextArray = await Promise.all(contextPromises);
      const context = contextArray.join('\n\n');

      return { success: true, context };
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      return { success: false, message };
    }
  },
});

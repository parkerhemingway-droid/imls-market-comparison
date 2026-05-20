import { DBSQLClient, IDBSQLSession } from '@databricks/sql';

let client: DBSQLClient | null = null;
let session: IDBSQLSession | null = null;

export async function getDataBricksConnection(): Promise<IDBSQLSession> {
  if (session) {
    return session;
  }

  const host = process.env.DATABRICKS_HOST;
  const path = process.env.DATABRICKS_PATH;
  const token = process.env.DATABRICKS_TOKEN;

  if (!host || !path || !token) {
    throw new Error('Missing DataBricks configuration. Please check environment variables.');
  }

  try {
    client = new DBSQLClient();

    session = await client.openSession({
      host,
      path,
      token,
      initialCatalog: 'main',
      initialSchema: 'silver_mls',
    });

    return session;
  } catch (error) {
    console.error('Failed to connect to DataBricks:', error);
    throw new Error('Failed to connect to DataBricks. Please check your credentials.');
  }
}

export async function executeQuery<T = any>(query: string): Promise<T[]> {
  try {
    const session = await getDataBricksConnection();
    const queryOperation = await session.executeStatement(query, {
      runAsync: true,
      maxRows: 10000,
    });

    const result = await queryOperation.fetchAll();
    await queryOperation.close();

    return result as T[];
  } catch (error) {
    console.error('Query execution failed:', error);
    console.error('Query:', query);
    throw new Error(`Query execution failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export async function closeConnection(): Promise<void> {
  try {
    if (session) {
      await session.close();
      session = null;
    }
    if (client) {
      await client.close();
      client = null;
    }
  } catch (error) {
    console.error('Error closing DataBricks connection:', error);
  }
}

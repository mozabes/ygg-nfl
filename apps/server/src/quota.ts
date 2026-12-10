import { createQuota } from '@mozabes/ygg-sports/server';
import { db } from './db';

/** YouTube Data API quota: 2,000 of the free 10,000 units a day, counted in the database. */
export const quota = createQuota(db, 2000);

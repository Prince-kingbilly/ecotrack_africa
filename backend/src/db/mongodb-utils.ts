import { mongoose } from './mongodb';

// MongoDB utility functions to replace MySQL-style queries

export type DbResult<T = any> = T[];
export type InsertResult = { insertedId?: mongoose.Types.ObjectId; acknowledged: boolean };

// Generic MongoDB query helper
export async function execute<T = any>(
  aggregation?: any,
  options?: any
): Promise<[T[], any]> {
  try {
    if (!aggregation || typeof aggregation === 'string') {
      throw new Error('MongoDB requires aggregation pipelines, not SQL strings');
    }

    // Handle different types of MongoDB operations
    if (Array.isArray(aggregation)) {
      // Aggregation pipeline
      const result = await aggregation;
      return [result as T[], []];
    }

    return [[], []];
  } catch (error) {
    console.error('MongoDB execute error:', error);
    throw error;
  }
}

// MongoDB aggregation helper
export async function aggregate<T = any>(
  model: any,
  pipeline: any[],
  options?: any
): Promise<T[]> {
  try {
    const result = await model.aggregate(pipeline, options);
    return result;
  } catch (error) {
    console.error('MongoDB aggregation error:', error);
    throw error;
  }
}

// MongoDB find helper
export async function find<T = any>(
  model: any,
  filter: any = {},
  options: any = {}
): Promise<T[]> {
  try {
    const result = await model.find(filter, null, options);
    return result;
  } catch (error) {
    console.error('MongoDB find error:', error);
    throw error;
  }
}

// MongoDB findOne helper
export async function findOne<T = any>(
  model: any,
  filter: any = {},
  options: any = {}
): Promise<T | null> {
  try {
    const result = await model.findOne(filter, null, options);
    return result;
  } catch (error) {
    console.error('MongoDB findOne error:', error);
    throw error;
  }
}

// MongoDB insert helper
export async function insertOne<T = any>(
  model: any,
  data: any
): Promise<{ insertedId?: mongoose.Types.ObjectId; acknowledged: boolean }> {
  try {
    const result = await model.create(data);
    return {
      insertedId: result._id,
      acknowledged: true
    };
  } catch (error) {
    console.error('MongoDB insert error:', error);
    throw error;
  }
}

// MongoDB update helper
export async function updateOne(
  model: any,
  filter: any,
  update: any,
  options: any = {}
): Promise<{ modifiedCount: number; acknowledged: boolean }> {
  try {
    const result = await model.updateOne(filter, update, options);
    return {
      modifiedCount: result.modifiedCount,
      acknowledged: result.acknowledged
    };
  } catch (error) {
    console.error('MongoDB update error:', error);
    throw error;
  }
}

// MongoDB updateMany helper
export async function updateMany(
  model: any,
  filter: any,
  update: any,
  options: any = {}
): Promise<{ modifiedCount: number; acknowledged: boolean }> {
  try {
    const result = await model.updateMany(filter, update, options);
    return {
      modifiedCount: result.modifiedCount,
      acknowledged: result.acknowledged
    };
  } catch (error) {
    console.error('MongoDB updateMany error:', error);
    throw error;
  }
}

// MongoDB delete helper
export async function deleteOne(
  model: any,
  filter: any,
  options: any = {}
): Promise<{ deletedCount: number; acknowledged: boolean }> {
  try {
    const result = await model.deleteOne(filter, options);
    return {
      deletedCount: result.deletedCount,
      acknowledged: result.acknowledged
    };
  } catch (error) {
    console.error('MongoDB delete error:', error);
    throw error;
  }
}

// MongoDB count helper
export async function count(
  model: any,
  filter: any = {}
): Promise<number> {
  try {
    const result = await model.countDocuments(filter);
    return result;
  } catch (error) {
    console.error('MongoDB count error:', error);
    throw error;
  }
}

// MongoDB pagination helper
export async function paginate<T = any>(
  model: any,
  filter: any = {},
  options: {
    page?: number;
    limit?: number;
    sort?: any;
    populate?: string | string[];
  } = {}
): Promise<{
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}> {
  try {
    const { page = 1, limit = 10, sort = { createdAt: -1 }, populate } = options;
    const skip = (page - 1) * limit;

    const countQuery = model.countDocuments(filter);
    const dataQuery = model.find(filter).sort(sort).skip(skip).limit(limit);

    if (populate) {
      if (typeof populate === 'string') {
        dataQuery.populate(populate);
      } else if (Array.isArray(populate)) {
        populate.forEach(field => dataQuery.populate(field));
      }
    }

    const [total, data] = await Promise.all([countQuery, dataQuery]);

    return {
      data,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  } catch (error) {
    console.error('MongoDB pagination error:', error);
    throw error;
  }
}

// Transaction helper
export async function withTransaction<T>(
  callback: (session: any) => Promise<T>
): Promise<T> {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const result = await callback(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
}

// Export all functions
export default {
  execute,
  aggregate,
  find,
  findOne,
  insertOne,
  updateOne,
  updateMany,
  deleteOne,
  count,
  paginate,
  withTransaction
};

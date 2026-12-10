import mongoose from "mongoose";
import Application from "../models/Application.js";

/**
 * Validate whether a string is a valid MongoDB ObjectId.
 * @param {string} id
 * @returns {boolean}
 */
export const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

/**
 * Compute application counts grouped by job ID.
 * @param {mongoose.Types.ObjectId[]} jobIds
 * @returns {Promise<Map<string, number>>}
 */
export const getApplicationCountMap = async (jobIds) => {
    if (!jobIds.length) return new Map();

    const counts = await Application.aggregate([
        { $match: { jobId: { $in: jobIds } } },
        { $group: { _id: "$jobId", count: { $sum: 1 } } },
    ]);

    return new Map(counts.map((item) => [item._id.toString(), item.count]));
};

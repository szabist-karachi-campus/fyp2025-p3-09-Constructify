import { defaultEmptyResponse } from "../config/defaultResponses.js";
import { queryFormat } from "../config/formats.js";
import sendEmail from "../helpers/mailer.js";
import Query from "../models/Query.js";
import { defaultEmailFormat } from "../utils/defaultMailFormat.js";

export const submitQuery = async (req, res) => {
    let response = defaultEmptyResponse();
    try {
        const { name, email, message } = req.body;

        if (!name || !email || !message) {
            response.message = "Missing required fields";
            return res.status(400).json(response);
        }

        const newQuery = new Query({
            name,
            email,
            message,
        });

        const savedQuery = await newQuery.save();

        sendEmail(
            savedQuery.email,
            'Your query received to us',
            `Hi ${savedQuery.name},\n\nThank you for contacting us.`,
            {
                html: defaultEmailFormat(
                    "Your query received to us",
                    savedQuery.name,
                    `
                        <p>Thank you for contacting us. We have received your query we will response you as soon as possible</p>
                    `
                )
            }
        );

        response.success = true;
        response.message = "Query submitted successfully";
        response.query = queryFormat(savedQuery);

        return res.status(201).json(response);
    } catch (error) {
        console.error("Error creating query:", error);

        if (error.name === 'ValidationError') {
            response.message = "Validation error";
            response.errors = {};
            Object.keys(error.errors).forEach((key) => {
                response.errors[key] = error.errors[key].message;
            });
            return res.status(400).json(response);
        }

        response.message = "Internal server error";
        response.errors = { general: error.message };
        return res.status(500).json(response);
    }
};

export const getQueries = async (req, res) => {
    let response = defaultEmptyResponse();
    try {
        let query = {};
        let skip = 0;
        let limit = 10;

        if (req.query.page && req.query.perPage) {
            skip = (req.query.page - 1) * req.query.perPage;
            limit = parseInt(req.query.perPage);
        }

        if (req.query.responded) {
            query.responded = req.query.responded === 'true';
        }

        if (req.query.search) {
            const search = req.query.search;
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { message: { $regex: search, $options: 'i' } }
            ];
        }

        const sort = { createdAt: -1 };

        const [queries, total] = await Promise.all([
            Query.find(query)
                .sort(sort)
                .limit(limit)
                .skip(skip),
            Query.countDocuments(query)
        ]);

        response.success = true;
        response.message = 'Queries fetched successfully';
        response.total = total;
        response.queries = queries.map(query => queryFormat(query));

        res.status(200).json(response);
    } catch (error) {
        console.error("Error fetching queries: ", error);
        response.message = "Internal server error";
        response.errors = { general: error.message };
        res.status(500).json(response);
    }
};

export const getQueryById = async (req, res) => {
  let response = defaultEmptyResponse();
  try {
    const { id } = req.params;

    const query = await Query.findById(id);
    
    if (!query) {
      response.message = "Query not found";
      return res.status(404).json(response);
    }

    response.success = true;
    response.message = 'Query fetched successfully';
    response.query = queryFormat(query);

    res.status(200).json(response);
  } catch (error) {
    console.error("Error fetching query:", error);

    if (error.name === 'CastError') {
      response.message = "Invalid query ID";
      return res.status(400).json(response);
    }

    response.message = "Internal server error";
    response.errors = { general: error.message };
    res.status(500).json(response);
  }
};

export const updateQuery = async (req, res) => {
    let response = defaultEmptyResponse();
    try {
        const { id } = req.params;
        const { responded } = req.body;

        if (typeof responded !== 'boolean') {
            response.message = "Invalid responded value - must be boolean";
            return res.status(400).json(response);
        }

        const updatedQuery = await Query.findByIdAndUpdate(
            id,
            { responded },
            { new: true, runValidators: true }
        );

        if (!updatedQuery) {
            response.message = "Query not found";
            return res.status(404).json(response);
        }

        response.success = true;
        response.message = `Query marked as ${responded ? 'responded' : 'pending'}`;
        response.query = queryFormat(updatedQuery);

        res.status(200).json(response);
    } catch (error) {
        console.error("Error updating query:", error);

        if (error.name === 'CastError') {
            response.message = "Invalid query ID";
            return res.status(400).json(response);
        }

        if (error.name === 'ValidationError') {
            response.message = "Validation error";
            response.errors = {};
            Object.keys(error.errors).forEach((key) => {
                response.errors[key] = error.errors[key].message;
            });
            return res.status(400).json(response);
        }

        response.message = "Internal server error";
        response.errors = { general: error.message };
        res.status(500).json(response);
    }
};

export const deleteQuery = async (req, res) => {
    let response = defaultEmptyResponse();
    try {
        const { id } = req.params;

        const deletedQuery = await Query.findByIdAndDelete(id);

        if (!deletedQuery) {
            response.message = "Query not found";
            return res.status(404).json(response);
        }

        response.success = true;
        response.message = "Query deleted successfully";
        response.query = queryFormat(deletedQuery);

        res.status(200).json(response);
    } catch (error) {
        console.error("Error deleting query:", error);

        if (error.name === 'CastError') {
            response.message = "Invalid query ID";
            return res.status(400).json(response);
        }

        response.message = "Internal server error";
        response.errors = { general: error.message };
        res.status(500).json(response);
    }
};

export const replyToQuery = async (req, res) => {
    let response = defaultEmptyResponse();
    try {
        const { id } = req.params;
        const { replyMessage } = req.body;

        if (!replyMessage) {
            response.message = "Reply message is required";
            return res.status(400).json(response);
        }

        const query = await Query.findById(id);
        if (!query) {
            response.message = "Query not found";
            return res.status(404).json(response);
        }

        sendEmail(
            query.email,
            'Reply to your query',
            `Hi ${query.name},\n\nThank you for contacting us. Here is our response:\n\n${replyMessage}\n\nBest regards,\nSupport Team`,
            {
                html: defaultEmailFormat(
                    "Reply to your query",
                    query.name,
                    `
            <p>Thank you for contacting us. Here is our response:</p>
            <div style="background-color: #f8f9fa; padding: 15px; border-left: 4px solid #0d9488; margin: 15px 0;">
              ${replyMessage.replace(/\n/g, '<br>')}
            </div>
            <p>Best regards,<br>Support Team</p>
          `
                )
            }
        );

        const updatedQuery = await Query.findByIdAndUpdate(
            id,
            { responded: true },
            { new: true }
        );

        response.success = true;
        response.message = "Reply sent successfully";
        response.query = queryFormat(updatedQuery);

        res.status(200).json(response);
    } catch (error) {
        console.error("Error replying to query:", error);

        if (error.name === 'CastError') {
            response.message = "Invalid query ID";
            return res.status(400).json(response);
        }

        response.message = "Internal server error";
        response.errors = { general: error.message };
        res.status(500).json(response);
    }
};

export default {
    submitQuery,
    getQueries,
    updateQuery,
    deleteQuery,
    replyToQuery,
    getQueryById
};
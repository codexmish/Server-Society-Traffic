import { NextFunction, Request, Response } from "express";
import httpStatus from "http-status";
import envConfig from "../envConfig";
import { AppError } from "../utils/appError";

export const globalErrorHandaler = async (
	err: any,
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	// -----initial error res data
	let statusCode: number = httpStatus.INTERNAL_SERVER_ERROR;
	let errMessage = err.message;
	let errorName = err.name || "Internal server error";

	// -----err set for prisma error
	if (err.sqlState === "23505") {
		statusCode = httpStatus.CONFLICT;
		errMessage = "Duplicate key Error";
	} else if (err.sqlState === "23503") {
		statusCode = httpStatus.BAD_REQUEST;
		errMessage = "Foreign key constraint failed";
	} else if (err.sqlState === "23502" || err.sqlState === "22P02") {
		statusCode = httpStatus.BAD_REQUEST;
		errMessage = "You have provided incorrect data type or missing data";
	} else if (err.sqlState === "28P01") {
		statusCode = httpStatus.INTERNAL_SERVER_ERROR;
		errMessage = "The provided credentials for the database are invalid";
	} else if (err.sqlState) {
		statusCode = httpStatus.INTERNAL_SERVER_ERROR;
		errMessage = "Error occurred during query execution";
	} else if (err.code === "RUNTIME.NO_ROWS") {
		statusCode = httpStatus.NOT_FOUND;
		errMessage = "The requested data was not found";
	} else if (err instanceof AppError) {
		statusCode = err.statusCode;
		errMessage = err.message;
	} else if (err instanceof Error) {
		errMessage = err.message;
	}

	// ------final err response send to client
	res.status(statusCode).json({
		success: false,
		statusCode: statusCode,
		name: errorName,
		message: errMessage,
		error: envConfig.node_env === "development" ? err.stack : "",
	});
};

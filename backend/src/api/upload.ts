import { Request, Response } from "express-serve-static-core"
import log4js from "log4js"
import config from "../config.js"
import fs from "fs"
import path from "path"
import multer from "multer"

const logger = log4js.getLogger("upload")
logger.level = config.logLevel

export function upload(req: Request, res: Response) {
    logger.info('File uploaded:', req.file)
    if (!req.file) {
        res.status(400).send({ "success": false, "message": "No file uploaded" })
        return
    }
    res.send({ "success": true, "url": config.baseUrl + "/uploads/" + req.file.filename })
}
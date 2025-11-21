import { Request, Response } from "express-serve-static-core"
import { UserModel } from "../model/UserModel.js"
import { User, UserType } from "../entity.js"
import config from "../config.js"
import log4js from "log4js"
import { gens } from "sspg"

const logger = log4js.getLogger("user")
logger.level = config.logLevel

let tokenIdMap: Map<string, number> = new Map()

export function getUserIdByToken(token: string | undefined) {
    return token ? tokenIdMap.get(token) : undefined
}

export function getUserInfo(req: Request, res: Response) {
    const { token } = req.body
    const userId = getUserIdByToken(token)
    if (userId == undefined) {
        res.status(401).send({ "success": false, "message": "invalid token" })
        return
    }
    UserModel.findById(userId).then((userModel) => {
        if (userModel == null) {
            res.status(404).send({ "success": false, "message": "user not found" })
            return
        }
        const user = userModel.user
        const type: UserType = user.type
        const lessons = user.lesson
        res.status(200).send({ "success": true, "user": { "id": user.id, "name": user.name, "type": type, "lesson": lessons } })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })
}

export function newUser(req: Request, res: Response) {
    const { username, hashedPassword, type } = req.body
    let _type: UserType
    if (type == "STUDENT") { _type = UserType.STUDENT }
    else if (type == "TEACHER") { _type = UserType.TEACHER }
    else { return }
    const user: User = {
        id: null,
        name: username,
        hashedPassword: hashedPassword,
        type: _type,
        lesson: []
    }

    new UserModel(user).save().then(() => {
        res.status(200).send({ "success": true })
    }).catch((e) => {
        res.status(500).send({ "success": false, "message": "internal server error" })
        logger.error(e)
    })

}

export function login(req: Request, res: Response) {
    const { username, hashedPassword } = req.body
    UserModel.findByName(username).then((userModel) => {
        if (userModel == null) {
            res.status(404).send({ "success": false, code: 1, "message": "用户不存在" })
            return
        }
        const user = userModel.user
        if (user.hashedPassword !== hashedPassword) {
            res.status(401).send({ "success": false, code: 2, "message": "密码错误" })
            return
        }
        const token = gens("Aa0", 64)
        tokenIdMap.set(token, user.id!)
        logger.trace(tokenIdMap)
        res.status(200).send({ "success": true, code: 0, "token": token })
    }).catch((e) => {
        res.status(500).send({ "success": false, code: 3, "message": "internal server error" })
        logger.error(e)
    })
}

export function checkToken(req: Request, res: Response) {
    const { token } = req.body
    const userId = tokenIdMap.get(token)
    if (userId == undefined) {
        res.status(401).send({ "success": false, "message": "invalid token" })
    } else {
        res.status(200).send({ "success": true, "userId": userId })
    }
}

export function changePassword(req: Request, res: Response) {
    const { token, hashedOldPassword, hashedNewPassword } = req.body
    const userId = tokenIdMap.get(token)
    if (userId == undefined) {
        res.status(401).send({ "success": false, "message": "invalid token" })
        return
    }
    UserModel.findById(userId).then((userModel) => {
        if (userModel == null) {
            res.status(404).send({ "success": false, "message": "user not found" })
            return
        }
        if (userModel.user.hashedPassword !== hashedOldPassword) {
            res.status(401).send({ "success": false, "message": "原密码错误" })
            return
        }
        const user = userModel.user
        user.hashedPassword = hashedNewPassword
        userModel.save().then(() => {
            res.status(200).send({ "success": true })
        }).catch((e) => {
            res.status(500).send({ "success": false, "message": "internal server error" })
            logger.error(e)
        })
    })
}
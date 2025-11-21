import { snackbar } from "mdui"
import config from "../config"
import { sha256 } from "../utils"

export const html = /* html */`
<div style="display: flex; justify-content: center; align-items: center;">
    <mdui-card style="width: 40rem;justify-content: center; align-items: center;padding: 2rem;">
        <div style="font-size: x-large;font-weight: bold;margin-bottom: 1rem;">注册</div>
        <mdui-text-field icon="account_circle" required id="input-username" label="用户名"></mdui-text-field>
        <mdui-text-field style="margin-top: 1rem;" icon="lock" required id="input-password" label="密码" type="password"
            toggle-password></mdui-text-field>
        <mdui-text-field style="margin-top: 1rem;margin-bottom: 0.5rem;" icon="lock" required id="input-confirm-password"
            label="确认密码" type="password" toggle-password></mdui-text-field>
        <mdui-radio-group id="input-type" value="STUDENT" style="margin-top: 0.5rem;">
            <mdui-radio value="STUDENT">学生</mdui-radio>
            <mdui-radio value="TEACHER">教师</mdui-radio>
        </mdui-radio-group>
        <div style="display: flex;margin-top: 0.5rem;margin-bottom: 0.5rem;gap: 0.5rem;">
            <mdui-button id="back-button" variant="outlined" style="width: 8rem;" full-width>返回</mdui-button>
            <mdui-button id="register-button" style="flex-grow: 1;">注册</mdui-button>
        </div>

</div>
`

export function init() {

    document.querySelector('#register-button')!.addEventListener('click', async () => {
        const username = document.querySelector<HTMLInputElement>('#input-username')!.value
        const password = document.querySelector<HTMLInputElement>('#input-password')!.value
        const confirmPassword = document.querySelector<HTMLInputElement>('#input-confirm-password')!.value
        const type = document.querySelector<HTMLInputElement>('#input-type')!.value
        if (password !== confirmPassword) {
            snackbar({ "message": "两次输入的密码不一致，请检查" })
            return
        }
        if (!testPasswordStrength(password)) {
            snackbar({ "message": "密码必须包含至少 8 位，包括大写字母、小写字母和数字" })
            return
        }
        if (username.length > 32) {
            snackbar({ "message": "用户名不能超过 32 个字符" })
            return
        }
        const hashedPassword = await sha256(password)
        const _ = {
            username,
            hashedPassword,
            type
        }
        console.log(_)
        fetch(config.apiEndpoint + '/users', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
        }).then(res => res.json()).then(data => {
            if (data.success) {
                snackbar({ "message": "注册成功！即将跳转至登录界面..." })
                setTimeout(() => {
                    window.location.href = '/#/login'
                }, 1000)
            } else {
                snackbar({ "message": "注册失败：" + data.message })
            }
        })

        function testPasswordStrength(password: string) {
            return /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/.test(password)
        }
    })


    document.querySelector('#back-button')!.addEventListener('click', () => {
        window.location.href = '/#/login'
    })

    console.log("register init")
}
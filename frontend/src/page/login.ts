import { snackbar } from "mdui"
import { sha256 } from "../utils"
import config from "../config"

export const html = /* html */`
<div style="display: flex; justify-content: center; align-items: center;">
    <mdui-card style="width: 40rem;justify-content: center; align-items: center;padding: 2rem;">
        <div style="font-size: x-large;font-weight: bold;margin-bottom: 1rem;">登录</div>
        <mdui-text-field icon="account_circle" required id="input-username" label="用户名" style="margin-bottom: 0.5rem;"></mdui-text-field>
        <mdui-text-field style="margin-top: 1rem;" icon="lock" required id="input-password" label="密码" type="password"
            toggle-password></mdui-text-field>
        <div style="display: flex;margin-top: 1.5rem;margin-bottom: 0.5rem;gap: 0.5rem;">
            <mdui-button id="register-button" variant="outlined" style="width: 8rem;" full-width>注册</mdui-button>
            <mdui-button id="login-button" style="flex-grow: 1;">登录</mdui-button>
        </div>
    </mdui-card>

</div>
`

export function init() {

    document.querySelector('#login-button')!.addEventListener('click', async () => {
        const username = document.querySelector<HTMLInputElement>('#input-username')!.value
        const password = document.querySelector<HTMLInputElement>('#input-password')!.value
        const hashedPassword = await sha256(password)
        const _ = {
            username,
            hashedPassword
        }
        console.log(_)
        fetch(config.apiEndpoint + '/users/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(_)
        }).then(res => res.json()).then(data => {
            if (data.success) {
                localStorage.setItem('token', data.token)
                snackbar({ "message": "登录成功！即将跳转至个人主页..." })
                setTimeout(() => {
                    window.location.href = '/#/dashboard'
                }, 1000)
            } else {
                snackbar({ "message": "登录失败：" + data.message })
            }
        })

    })


    document.querySelector('#register-button')!.addEventListener('click', () => {
        window.location.href = '/#/register'
    })

    console.log('login init')
}
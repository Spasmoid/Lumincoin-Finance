import config from "./config";
import {AuthUtils} from "./auth-utils";

export class HttpUtils {
    public static checkToken(): boolean {
        return !!localStorage.getItem('accessToken');
    }

    public static async request(url: string, method: string = 'GET', useAuth: boolean = true, body: any = null): Promise<any> {
        const result: any = {
            error: false,
            response: null
        }

        const params: any = {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            }
        }

        let token: string | null = null;

        if (useAuth) {
            token = localStorage.getItem('accessToken');
            if (token) {
                params.headers['x-auth-token'] = token;
            }
        }

        if (body) {
            params.body = JSON.stringify(body);
        }

        let response: Response | null = null;
        try {
            response = await fetch(`${config.api}${url}`, params);
            result.response = await response.json();
        } catch (e) {
            result.error = true;
            return result;
        }

        if (response.status < 200 || response.status >= 300) {
            result.error = true;
            if (useAuth && response.status === 401) {
                if (!token) {
                    location.reload();
                    result.redirect = '/login';
                } else {
                    const updateTokenResult: boolean = await AuthUtils.updateRefreshToken();

                    if (updateTokenResult) {
                        return this.request(url, method, useAuth, body);
                    } else {
                        location.reload();
                        result.redirect = '/login';
                    }
                }
            }
        }
        return result;
    }
}
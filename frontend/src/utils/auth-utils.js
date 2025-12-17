import config from "./config.js";

export class AuthUtils {
    static async updateRefreshToken() {
        let result = false;
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
            const response = await fetch(`${config.api}/refresh`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    refreshToken: refreshToken
                })
            });
            if (response && response.status === 200) {
                const tokens = await response.json();
                if (tokens && !tokens.error) {
                    localStorage.setItem('accessToken', tokens.accessToken);
                    localStorage.setItem('refreshToken', tokens.refreshToken);
                    result = true;
                }
            }
        }

        if (!result) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('userData');
            localStorage.removeItem('balance');
        }

        return result;
    }
}
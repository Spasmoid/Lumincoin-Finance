import config from "./config";

export class AuthUtils {
    public static async updateRefreshToken(): Promise<boolean> {
        let result: boolean = false;
        const refreshToken: string | null = localStorage.getItem('refreshToken');
        if (refreshToken) {
            const response: Response = await fetch(`${config.api}/refresh`, {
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
                    localStorage.setItem('accessToken', tokens.accessToken as string);
                    localStorage.setItem('refreshToken', tokens.refreshToken as string);
                    result = true;
                }
            }
        }

        if (!result) {
            localStorage.removeItem('accessToken');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('userData');
        }

        return result;
    }
}
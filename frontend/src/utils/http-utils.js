export class HttpUtils {
    static checkToken() {
        return !!localStorage.getItem('accessToken');
    }
}
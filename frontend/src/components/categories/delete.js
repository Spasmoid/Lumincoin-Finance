import {HttpUtils} from "../../utils/http-utils";

export class Delete {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            return this.openNewRoute('/');
        }

        this.deleteOperation().then();
    }

    async deleteOperation() {
        const result = await HttpUtils.request('/operations/' + this.id, 'DELETE', true);

        if (result.error) {
            alert(result.response.message);
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        return this.openNewRoute('/list');
    }
}
import {HttpUtils} from "../../../utils/http-utils";

export class OutcomesDelete {
    constructor(openNewRoute) {
        this.openNewRoute = openNewRoute;

        this.id = new URLSearchParams(window.location.search).get('id');
        if (!this.id) {
            return this.openNewRoute('/');
        }

        this.deleteOutcome().then();
    }

    async deleteOutcome() {
        const result = await HttpUtils.request('/categories/expense/' + this.id, 'DELETE', true, {});

        if (result.error) {
            alert(result.response.message);
            return result.redirect ? this.openNewRoute(result.redirect) : null;
        }

        return this.openNewRoute('/outcomes-list');
    }
}
import {HttpUtils} from "../../utils/http-utils";
import {Periods} from "../../types/periods.type";
import {DefaultResponseType} from "../../types/default-response.type";
import {OperationsResponseType, OperationType} from "../../types/operations-response.type";

export class List {
    readonly openNewRoute: (route: string) => Promise<void>;
    private dateFrom: HTMLInputElement | null;
    private dateUntil: HTMLInputElement | null;

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        this.dateFrom = null;
        this.dateUntil = null;

        this.loadOperations(Periods.Today).then();
        this.initEvents();
    }

    private initEvents(): void {
        const radioButtons: NodeList | null = document.querySelectorAll('input[type=radio]');

        this.dateFrom = document.getElementById('date-from') as HTMLInputElement;
        this.dateUntil = document.getElementById('date-until') as HTMLInputElement;
        const today: string = new Date().toISOString().split('T')[0];

        if (this.dateFrom && this.dateUntil) {
            this.dateFrom.value = today;
            this.dateUntil.value = today;
        }

        radioButtons.forEach(radioButton => {
            radioButton.addEventListener('change', (e) => {
                let target = e.target as HTMLInputElement | null;
                if (target && target.checked) {
                    if (this.dateFrom && this.dateUntil) {
                        if (target.value === 'interval') {
                            this.dateFrom.removeAttribute('disabled');
                            this.dateUntil.removeAttribute('disabled');
                            this.onDateChange();

                        } else {
                            this.dateFrom.setAttribute('disabled', 'disabled');
                            this.dateUntil.setAttribute('disabled', 'disabled');
                            this.loadOperations(target.value as Periods).then();
                        }
                    }
                }
            });
        });

        this.dateFrom.addEventListener('change', () => this.onDateChange());
        this.dateUntil.addEventListener('change', () => this.onDateChange());
    }

    private onDateChange(): void {
        if (!this.dateFrom || !this.dateUntil) return;

        const from = this.dateFrom.value;
        const until = this.dateUntil.value;

        if ((!from || !until) || (from > until)) return;

        this.loadOperationsInterval(from, until).then();
    }

    private async loadOperationsInterval(from: string, until: string): Promise<void> {

        const result: DefaultResponseType | OperationsResponseType = await HttpUtils.request(`/operations?period=interval&dateFrom=${from}&dateTo=${until}`);

        if (result.error) {
            if ('message' in result.response) {
                const message = result.response && result.response.message ? result.response.message : 'Произошла ошибка при загрузке операций по текущему интервалу';
                alert(message);

            }
            if ('redirect' in result && result.redirect) {
                await this.openNewRoute(result.redirect);
                return;
            }
            return;
        }

        this.showOperations(result.response as OperationType[]);
    }

    private async loadOperations(period: Periods): Promise<void> {
        const result: DefaultResponseType | OperationsResponseType = await HttpUtils.request('/operations?period=' + period);

        if (result.error) {
            if ('message' in result.response) {
                const message = result.response && result.response.message ? result.response.message : 'Произошла ошибка при загрузке операций по текущему интервалу';
                alert(message);

            }
            if ('redirect' in result && result.redirect) {
                await this.openNewRoute(result.redirect);
                return;
            }
            return;
        }

        this.showOperations(result.response as OperationType[]);
    }

    showOperations(operations: OperationType[]): void {
        const operationsEl: HTMLElement | null = document.getElementById('operations');
        if (!operationsEl) return;
        operationsEl.innerHTML = '';

        const emptyMessageElement = document.getElementById('empty-message');
        if (emptyMessageElement) {
            emptyMessageElement.classList.add('d-none');
        }

        if (operations && operations.length > 0) {
            for (let i = 0; i < operations.length; i++) {
                const trElement: HTMLTableRowElement = document.createElement('tr');
                trElement.insertCell().innerText = (i + 1).toString();
                const typeClass: 'text-success' | 'text-danger' = operations[i].type === 'income' ? 'text-success' : 'text-danger';
                const typeText: 'доход' |'расход' = operations[i].type === 'income' ? 'доход' : 'расход';
                trElement.insertCell().innerHTML = '<span class=' + typeClass + '>'+ typeText + '</span>';
                trElement.insertCell().innerText = operations[i].category ?? 'Без категории';
                trElement.insertCell().innerText = operations[i].amount + '$';
                trElement.insertCell().innerText = operations[i].date.split('-').reverse().join('.');
                trElement.insertCell().innerText = operations[i].comment;
                const cell: HTMLTableCellElement = trElement.insertCell();
                cell.innerHTML = '<a href="javascript:void(0)" style="margin-right: 5px" data-toggle="modal" data-target="#modal-default" class="delete-button" data-id="' + operations[i].id + '"><i class="fas fa-trash"></i></a>\n' + '<a href="/edit?id=' + operations[i].id + '"><i class="fas fa-pen"></i></a>';
                operationsEl.appendChild(trElement);

                const deleteBtn: HTMLElement | null = cell.querySelector('.delete-button');
                if (deleteBtn) {
                    deleteBtn.addEventListener('click', (e) => {
                        const target: HTMLAnchorElement = e.currentTarget as HTMLAnchorElement;
                        if (target) {
                            const id: number = Number(target.dataset.id);
                            const confirmDeleteBtn: HTMLElement | null = document.getElementById('confirm-delete');
                            if (confirmDeleteBtn) {
                                (confirmDeleteBtn as HTMLAnchorElement).href = `/delete?id=${id.toString()}`;
                            }
                        }
                    });
                }
            }
        } else {
            if (emptyMessageElement) {
                emptyMessageElement.classList.remove('d-none');
            }
        }
    }
}
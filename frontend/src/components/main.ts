import {HttpUtils} from "../utils/http-utils";
import { Chart } from 'chart.js';
import {CategoriesResponseType, CategoryType} from "../types/categories-response.type";
import {DefaultResponseType} from "../types/default-response.type";
import {OperationsResponseType, OperationType} from "../types/operations-response.type";
import {Periods} from "../types/periods.type";
import {pieDataType} from "../types/pie-data.type";

export class Main {
    readonly openNewRoute: (route: string) => Promise<void>;
    private incomeChart: Chart | null;
    private outcomeChart: Chart | null;
    private dateFrom: HTMLInputElement | null;
    private dateUntil: HTMLInputElement | null;
    private incomes: OperationType[];
    private outcomes: OperationType[];

    constructor(openNewRoute: (route: string) => Promise<void>) {
        this.openNewRoute = openNewRoute;

        this.incomeChart = null;
        this.outcomeChart = null;

        this.dateFrom = null;
        this.dateUntil = null;

        this.incomes = [];
        this.outcomes = [];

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

    private async getIncomeCategories(): Promise<CategoryType[]> {
        const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/income');

        if ('redirect' in result && result.redirect) {
            await this.openNewRoute(result.redirect);
            return [];
        }

        if (result.error || !Array.isArray(result.response)) {
            return [];
        }

        return result.response;
    }

    private async getOutcomeCategories(): Promise<CategoryType[]> {
        const result: DefaultResponseType | CategoriesResponseType = await HttpUtils.request('/categories/expense');

        if ('redirect' in result && result.redirect) {
            await this.openNewRoute(result.redirect);
            return [];
        }

        if (result.error || !Array.isArray(result.response)) {
            return [];
        }

        return result.response;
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

        this.incomes = this.getIncomeOperations(result.response as OperationType[]);
        this.outcomes = this.getOutcomeOperations(result.response as OperationType[]);

        this.loadCharts().then();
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

        this.incomes = this.getIncomeOperations(result.response as OperationType[]);
        this.outcomes = this.getOutcomeOperations(result.response as OperationType[]);

        this.loadCharts().then();
    }

    private getIncomeOperations(operations: OperationType[]): OperationType[] {
        if (operations && operations.length > 0) {
            return operations.filter(operation => operation.type === 'income');
        }
        return [];
    }

    private getOutcomeOperations(operations: OperationType[]): OperationType[] {
        if (operations && operations.length > 0) {
            return operations.filter(operation => operation.type === 'expense');
        }
        return [];
    }

    private async loadCharts(): Promise<void> {
        const pieChartIncomeCanvasEl: JQuery = $('#pie-chart-income');
        const pieChartOutcomeCanvasEl: JQuery = $('#pie-chart-outcome');

        const pieChartIncomeCanvas: HTMLElement | undefined = pieChartIncomeCanvasEl.get(0);
        const pieChartOutcomeCanvas: HTMLElement | undefined = pieChartOutcomeCanvasEl.get(0);

        if (!(pieChartIncomeCanvas instanceof HTMLCanvasElement) || !(pieChartOutcomeCanvas instanceof HTMLCanvasElement)) return;

        pieChartIncomeCanvas.getContext('2d');
        pieChartOutcomeCanvas.getContext('2d');

        const incomeCategories: CategoryType[] = await this.getIncomeCategories();
        const outcomeCategories: CategoryType[] = await this.getOutcomeCategories();

        let incomeLabels: string[] = [];
        if (incomeCategories && incomeCategories.length > 0) {
            for (let i = 0; i < incomeCategories.length; i++) {
                incomeLabels.push(incomeCategories[i].title);
            }
            incomeLabels.push('Без категории');
        }
        let outcomeLabels: string[] = [];
        if (outcomeCategories && outcomeCategories.length > 0) {
            for (let i = 0; i < outcomeCategories.length; i++) {
                outcomeLabels.push(outcomeCategories[i].title);
            }
            outcomeLabels.push('Без категории');
        }

        const incomeSums: number[] = this.getSumsByCategory(incomeCategories, this.incomes);
        const outcomeSums: number[] = this.getSumsByCategory(outcomeCategories, this.outcomes);

        const pieDataIncome: pieDataType = {
            labels: incomeLabels,
            datasets: [{
                data: incomeSums,
                backgroundColor: this.generateColors(incomeSums)
            }]
        };

        const pieDataOutcome: pieDataType = {
            labels: outcomeLabels,
            datasets: [{
                data: outcomeSums,
                backgroundColor: this.generateColors(outcomeSums)
            }]
        };

        const pieOptions: any = {
            maintainAspectRatio: false,
            responsive: true,
        };

        if (this.incomeChart) this.incomeChart.destroy();
        if (this.outcomeChart) this.outcomeChart.destroy();

        this.incomeChart = new Chart(pieChartIncomeCanvas, { type: 'pie', data: pieDataIncome, options: pieOptions });
        this.outcomeChart = new Chart(pieChartOutcomeCanvas, { type: 'pie', data: pieDataOutcome, options: pieOptions });
    }

    private getSumsByCategory(categories: CategoryType[], operations: OperationType[]): number[] {
        let sums: number[] = [];
        if (categories && operations) {
            categories.forEach(category => {
                let categorizedSum: number = 0;
                operations.forEach(operation => {
                    if (operation.category) {
                        if (operation.category === category.title) {
                            categorizedSum += operation.amount;
                        }
                    }
                });
                sums.push(categorizedSum);
            });

            let uncategorizedSum: number = 0;
            operations.forEach(operation => {
                if (!operation.category) {
                    uncategorizedSum += operation.amount;
                }
            });
            sums.push(uncategorizedSum);
        }
        return sums;
    }

    private generateColors(array: number[]): string[] {
        const defaultColors: string[]  = ['#DC3545', '#FD7E14', '#FFC107', '#20C997', '#0D6EFD'];
        if (array.length <= defaultColors.length) {
            return defaultColors;
        }

        let generatedColors: string[] = [...defaultColors];

        for (let c = 0; c < (array.length - defaultColors.length); c++) {
            let letters: string = '0123456789ABCDEF';
            let color: string = '#';
            for (let i = 0; i < 6; i++) {
                color += letters[Math.floor(Math.random() * 16)];
            }
            generatedColors.push(color);
        }

        return generatedColors;
    }
}
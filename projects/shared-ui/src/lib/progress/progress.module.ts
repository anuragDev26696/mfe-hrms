import { NgModule } from "@angular/core";
import { ProgressBar } from "./progress-bar/progress-bar";
import { ProgressSpinner } from "./progress-spinner/progress-spinner";

@NgModule({
    imports: [ProgressBar, ProgressSpinner],
    exports: [ProgressBar, ProgressSpinner],
})
export class ProgressModule {}
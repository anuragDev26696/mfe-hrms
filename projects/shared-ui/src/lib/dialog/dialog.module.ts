import { NgModule } from "@angular/core";
import { Dialog } from "./dialog";
import { DialogActionsDirective, DialogCloseDirective, DialogContentDirective, DialogTitleDirective } from "./dialog-directives";

@NgModule({
    imports: [DialogCloseDirective, DialogTitleDirective, DialogActionsDirective, DialogContentDirective],
    exports: [DialogCloseDirective, DialogTitleDirective, DialogActionsDirective, DialogContentDirective],
    providers: [Dialog]
})
export class DialogModule {}
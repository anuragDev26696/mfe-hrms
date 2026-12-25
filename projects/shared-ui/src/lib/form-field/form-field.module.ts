import { NgModule } from "@angular/core";
import { FormField } from "./form-field";
import { FormFieldErrorDirective, FormFieldHintDirective, FormFieldLabelDirective, FormFieldPrefixDirective, FormFieldSuffixDirective, InputDirective } from "./form-field.directives";

@NgModule({
    imports: [FormField, FormFieldErrorDirective, FormFieldHintDirective, FormFieldLabelDirective, FormFieldPrefixDirective, FormFieldSuffixDirective, InputDirective],
    exports: [FormField, FormFieldErrorDirective, FormFieldHintDirective, FormFieldLabelDirective, FormFieldPrefixDirective, FormFieldSuffixDirective, InputDirective],
}) export class FormFieldModule {}
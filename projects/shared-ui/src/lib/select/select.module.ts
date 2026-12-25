import { NgModule } from "@angular/core";
import { Select } from "./select";
import { Option } from "./option/option";
import { OptionGroup } from "./option-group/option-group";
import { SelectValueDirective } from "./select-value.directive";

@NgModule({
    imports: [Select, Option, OptionGroup, SelectValueDirective],
    exports: [Select, Option, OptionGroup, SelectValueDirective],
})
export class SelectModule {}
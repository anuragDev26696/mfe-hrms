import { NgModule } from "@angular/core";
import { Menu } from "./menu";
import { MenuItem } from "./menu-item";
import { MenuTrigger } from "./menu-trigger";
import { MenuDivider } from "./menu-divider";
import { MenuGroup } from "./menu-group";
import { MenuContent } from "./menu-content";

@NgModule({
    imports: [Menu, MenuItem, MenuTrigger, MenuDivider, MenuGroup, MenuContent],
    exports: [Menu, MenuItem, MenuTrigger, MenuDivider, MenuGroup, MenuContent]
})
export class MenuModule {}
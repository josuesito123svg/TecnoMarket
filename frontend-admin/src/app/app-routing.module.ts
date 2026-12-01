import { NgModule } from "@angular/core";
import { RouterModule, Routes } from "@angular/router";

import { DashboardComponent } from "./dashboard.component";
import { AuthGuard } from "./guards/auth.guard";

const routes: Routes = [
    {
        path: "",
        redirectTo: "login",
        pathMatch: "full"
    },
    {
        path: "login",
        component: DashboardComponent
    },
    {
        path: "admin",
        component: DashboardComponent,
        canActivate: [AuthGuard]
    },
    {
        path: "**",
        redirectTo: "login"
    }
];

@NgModule({
    imports: [
        RouterModule.forRoot(routes)
    ],
    exports: [
        RouterModule
    ]
})
export class AppRoutingModule {}
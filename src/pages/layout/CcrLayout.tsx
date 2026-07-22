import { Route, Switch } from "wouter";
import { UnileverHeader } from "@/components/unilever-header";
import { CcrNavItems } from "@/constants/header";
import { CcrWorkspace } from "@/pages/ccr";
import CcrMasterMaintenancePage from "@/pages/ccr/ccr-master-maintenance";
import CcrConfigurePage from "@/pages/ccr/ccr-configure";

const CcrLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      <UnileverHeader module="CCR" navItems={CcrNavItems} />
      <Switch>
        <Route path="/ccr/master-maintenance" component={CcrMasterMaintenancePage} />
        <Route path="/ccr/configure/:cbuCode" component={CcrConfigurePage} />
        <Route path="/ccr" component={CcrWorkspace} />
      </Switch>
    </div>
  );
};

export default CcrLayout;

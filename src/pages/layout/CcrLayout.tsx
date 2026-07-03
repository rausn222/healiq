import { Route, Switch } from "wouter";
import { UnileverHeader } from "@/components/unilever-header";
import { CcrNavItems } from "@/constants/header";
import { CcrWorkspace } from "@/pages/ccr";

const CcrLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      <UnileverHeader module="CCR" navItems={CcrNavItems} />
      <Switch>
        <Route path="/ccr" component={CcrWorkspace} />
      </Switch>
    </div>
  );
};

export default CcrLayout;

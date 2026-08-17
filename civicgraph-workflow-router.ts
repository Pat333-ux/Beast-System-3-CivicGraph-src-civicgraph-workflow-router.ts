// Beast-System-3-CivicGraph/src/civicgraph-workflow-router.ts

import {
  CivicGraphRuntime,
  CivicNode,
} from "./civicgraph-runtime";
import { CivicGraphMinistryMap } from "./civicgraph-ministry-map";
import { CivicGraphGovernanceResolver } from "./civicgraph-governance";

export interface WorkflowRoute {
  nodeId: string;
  workflowId: string;
  ministryId: string | null;
  authority: string;
  reason: string;
}

export class CivicGraphWorkflowRouter {
  constructor(
    private graph: CivicGraphRuntime,
    private ministries: CivicGraphMinistryMap,
    private governance: CivicGraphGovernanceResolver
  ) {}

  // Determine workflow based on node type
  private resolveWorkflowByType(node: CivicNode): string {
    switch (node.type) {
      case "CITIZEN":
        return "workflow_citizen_services";
      case "AGENT":
        return "workflow_agent_operations";
      case "MINISTRY":
        return "workflow_ministry_management";
      case "AUTHORITY":
        return "workflow_authority_governance";
      default:
        return "workflow_general_governance";
    }
  }

  // Main workflow routing function
  public route(nodeId: string): WorkflowRoute | null {
    const snapshot = this.graph.snapshot();
    const node = snapshot.nodes.find(n => n.id === nodeId);
    if (!node) return null;

    const ministryRoute = this.ministries.resolvePrimaryMinistry(nodeId);
    const governanceRoute = this.governance.resolve(nodeId);

    const workflowId = this.resolveWorkflowByType(node);

    return {
      nodeId,
      workflowId,
      ministryId: ministryRoute ? ministryRoute.ministryId : null,
      authority: governanceRoute ? governanceRoute.authority : "authority_governance_core",
      reason: ministryRoute
        ? `Primary ministry: ${ministryRoute.ministryId}`
        : "No direct ministry; default workflow applied",
    };
  }
}

// Example wiring
export function createWorkflowRouter(
  graph: CivicGraphRuntime,
  ministries: CivicGraphMinistryMap,
  governance: CivicGraphGovernanceResolver
): CivicGraphWorkflowRouter {
  return new CivicGraphWorkflowRouter(graph, ministries, governance);
}

import { buildModule } from "@nomicfoundation/hardhat-ignition/modules";

export default buildModule("NullScriptRegistryModule", (m) => {
  const registry = m.contract("NullScriptRegistry");
  return { registry };
});

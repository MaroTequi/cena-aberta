import { AccountPage } from "../account-page";
import { origin } from "../data";
import { Copy, Screen } from "../ui";

export default function Selete() {
  if (!origin)
    return (
      <Screen>
        <Copy>Sélete indisponível.</Copy>
      </Screen>
    );
  return <AccountPage uri={origin + "/salas"} title="Sélete" />;
}

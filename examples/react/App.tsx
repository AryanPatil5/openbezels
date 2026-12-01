import { DeviceFrame } from "openbezels/react";

export function App() {
  return (
    <>
      <DeviceFrame device="iphone-17-pro" finish="silver" src="/shot.png" alt="The app's home screen" />
      <DeviceFrame device="auto" src="/shot.png" alt="The app's home screen" shadow />
      <DeviceFrame style="frameless" src="/shot.png" alt="The app's home screen" />
    </>
  );
}

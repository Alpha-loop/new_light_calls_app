import { Platform } from "react-native";

import { WebView } from "react-native-webview";

interface Props {
  uri: string;

  onLoaded: () => void;
}

// Tablets ask websites for the DESKTOP version by default (iPadOS and
// Android tablets both drop "Mobile" from the user agent). The church
// forms then render their desktop layout: a stretched logo, and
// dropdown lists drawn at the top of the page. Forcing the mobile
// user agent / content mode gives the same layout as on a phone.
const MOBILE_UA = Platform.select({
  android:
    "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36",
  default: undefined,
});

const VIEWPORT_JS = `
  (function () {
    var m = document.querySelector('meta[name=viewport]');
    var c = 'width=device-width, initial-scale=1, maximum-scale=1';
    if (m) { m.setAttribute('content', c); }
    else {
      m = document.createElement('meta');
      m.name = 'viewport';
      m.content = c;
      document.head.appendChild(m);
    }
  })();
  true;
`;

export default function WebViewLoader({ uri, onLoaded }: Props) {
  return (
    <WebView
      source={{ uri }}
      onLoad={onLoaded}
      userAgent={MOBILE_UA}
      contentMode="mobile"
      injectedJavaScript={VIEWPORT_JS}
      javaScriptEnabled
      domStorageEnabled
      setSupportMultipleWindows={false}
      androidLayerType="hardware"
      automaticallyAdjustContentInsets={false}
    />
  );
}

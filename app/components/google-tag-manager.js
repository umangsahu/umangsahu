import Script from "next/script";

const containerId = "GTM-TRQMFHM3";
const initializeTagManager = `
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
  const tagManager = document.createElement("script");
  tagManager.async = true;
  tagManager.src = "https://www.googletagmanager.com/gtm.js?id=${containerId}";
  document.head.appendChild(tagManager);
`;

export default function GoogleTagManager() {
  return (
    <>
      <Script id="google-tag-manager">{initializeTagManager}</Script>
      <noscript>
        <iframe
          title="Google Tag Manager"
          src={`https://www.googletagmanager.com/ns.html?id=${containerId}`}
          width="0"
          height="0"
          hidden
        />
      </noscript>
    </>
  );
}

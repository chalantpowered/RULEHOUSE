const Runtime = (function () {
  const Link = function (Bytes, Type) {
    return URL.createObjectURL(new Blob([Bytes], { type: Type }));
  };

  const Load = function (Address) {
    return new Promise(function (Resolve, Reject) {
      const Tag = document.createElement("script");
      Tag.src = Address;
      Tag.onload = Resolve;
      Tag.onerror = function () { Reject(new Error("The game loader could not be started")); };
      document.head.appendChild(Tag);
    });
  };

  const Boot = async function (Options) {
    const Release = Options.Release;
    const Settings = Options.Config;
    const Phase = function (Name, Share) {
      const Span = Settings.Phases[Name];
      Options.Report({ Phase: Name, Fraction: Span[0] + (Span[1] - Span[0]) * Math.min(1, Math.max(0, Share)) });
    };

    Phase("Start", 0);
    const Loader = Link(await (await Release.Open("Build.loader.js")).text(), "text/javascript");
    const Framework = Link(await (await Release.Open("Build.framework.js")).text(), "text/javascript");
    const Code = Link(await Release.Join("Build.wasm", "application/wasm"), "application/wasm");
    Phase("Start", 0.6);
    const Data = Link(await Release.Join("Build.data", "application/octet-stream"), "application/octet-stream");
    await Load(Loader);
    Phase("Start", 1);

    await createUnityInstance(Options.Canvas, {
      arguments: [],
      dataUrl: Data,
      frameworkUrl: Framework,
      codeUrl: Code,
      streamingAssetsUrl: "StreamingAssets",
      companyName: Settings.Game.Company,
      productName: Settings.Game.Name,
      productVersion: Settings.Game.Version,
      matchWebGLToCanvasSize: true,
      showBanner: function (Message, Kind) { if (Kind === "error") console.error(Message); else console.warn(Message); }
    }, function (Share) { Phase("Extract", Share); });
    Options.Opened();
  };

  return { Boot: Boot };
})();

if (typeof module !== "undefined") module.exports = Runtime;

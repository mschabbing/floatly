//
//  ViewController.swift
//  Floatly
//
//  Created by Markus Schabbing on 18.12.26.
//

import Cocoa
import SafariServices
import WebKit

let extensionBundleIdentifier = "io.github.mschabbing.Floatly.Extension"

class ViewController: NSViewController, WKNavigationDelegate, WKScriptMessageHandler {

    @IBOutlet var webView: WKWebView!

    override func viewDidLoad() {
        super.viewDidLoad()

        self.webView.navigationDelegate = self

        self.webView.configuration.userContentController.add(self, name: "controller")

        let language = isGerman ? "de" : "en"
        self.webView.configuration.userContentController.addUserScript(WKUserScript(
            source: "document.documentElement.lang = '\(language)'",
            injectionTime: .atDocumentStart, forMainFrameOnly: true))

        self.webView.loadFileURL(Bundle.main.url(forResource: "Main", withExtension: "html")!, allowingReadAccessTo: Bundle.main.resourceURL!)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as! String
        webView.evaluateJavaScript("showVersion('\(version)')")
        Task {
            // Without a connection the window simply shows no update status.
            guard let latest = try? await UpdateChecker.latestVersion() else { return }
            let update = UpdateChecker.isNewer(latest, than: version) ? latest : ""
            _ = try? await webView.evaluateJavaScript("showUpdate('\(update)')")
        }

        SFSafariExtensionManager.getStateOfSafariExtension(withIdentifier: extensionBundleIdentifier) { (state, error) in
            guard let state = state, error == nil else {
                // Insert code to inform the user that something went wrong.
                return
            }

            DispatchQueue.main.async {
                if #available(macOS 13, *) {
                    webView.evaluateJavaScript("show(\(state.isEnabled), true)")
                } else {
                    webView.evaluateJavaScript("show(\(state.isEnabled), false)")
                }
            }
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        if (message.body as! String == "download-update") {
            NSWorkspace.shared.open(UpdateChecker.download)
            return
        }
        if (message.body as! String != "open-preferences") {
            return;
        }

        SFSafariApplication.showPreferencesForExtension(withIdentifier: extensionBundleIdentifier) { error in
            DispatchQueue.main.async {
                NSApplication.shared.terminate(nil)
            }
        }
    }

}

//
//  AppDelegate.swift
//  Floatly
//
//  Created by Markus Schabbing on 18.12.26.
//

import Cocoa

/// English is used for every language but German.
let isGerman = Bundle.main.preferredLocalizations.first == "de"

@main
class AppDelegate: NSObject, NSApplicationDelegate {

    func applicationDidFinishLaunching(_ notification: Notification) {
        if isGerman, let menu = NSApp.mainMenu { translate(menu) }
    }

    /// The storyboard holds the English titles.
    private func translate(_ menu: NSMenu) {
        let titles = [
            "About Floatly": "Über Floatly",
            "Hide Floatly": "Floatly ausblenden",
            "Hide Others": "Andere ausblenden",
            "Show All": "Alle einblenden",
            "Quit Floatly": "Floatly beenden",
            "Help": "Hilfe",
            "Floatly Help": "Floatly-Hilfe",
        ]
        menu.title = titles[menu.title] ?? menu.title
        for item in menu.items {
            item.title = titles[item.title] ?? item.title
            if let submenu = item.submenu { translate(submenu) }
        }
    }

    func applicationShouldTerminateAfterLastWindowClosed(_ sender: NSApplication) -> Bool {
        return true
    }

}

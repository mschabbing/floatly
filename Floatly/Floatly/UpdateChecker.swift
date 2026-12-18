import Foundation

/// Asks GitHub for the number of the latest version; installing stays with the user.
enum UpdateChecker {
    static let download = URL(string: "https://github.com/mschabbing/floatly/releases/latest/download/Floatly.dmg")!
    private static let release = URL(string: "https://api.github.com/repos/mschabbing/floatly/releases/latest")!

    private struct Release: Decodable { let tag_name: String }

    static func latestVersion() async throws -> String {
        let request = URLRequest(url: release, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 15)
        let (data, _) = try await URLSession.shared.data(for: request)
        let tag = try JSONDecoder().decode(Release.self, from: data).tag_name
        guard let match = tag.wholeMatch(of: #/v?(\d+(?:\.\d+)*)/#) else { throw URLError(.cannotParseResponse) }
        return String(match.1)
    }

    static func isNewer(_ version: String, than other: String) -> Bool {
        version.compare(other, options: .numeric) == .orderedDescending
    }
}

import ExpoModulesCore
import MusicKit

internal struct CosmicQueueMusicKitSong: Record {
  @Field var title: String = ""
  @Field var artist: String = ""
}

internal struct CosmicQueueMusicKitPlaylistRequest: Record {
  @Field var appName: String = "Cosmic Queue"
  @Field var description: String = ""
  @Field var name: String = ""
  @Field var songs: [CosmicQueueMusicKitSong] = []
}

public final class CosmicQueueMusicKitModule: Module {
  public func definition() -> ModuleDefinition {
    Name("CosmicQueueMusicKit")

    AsyncFunction("createPlaylist") { (request: CosmicQueueMusicKitPlaylistRequest) async throws -> [String: String?] in
      guard #available(iOS 16.0, *) else {
        throw MusicKitUnavailableException()
      }

      let status = await MusicAuthorization.request()
      guard status == .authorized else {
        throw MusicKitAuthorizationException(status.rawValue)
      }

      let songs = try await catalogSongs(for: request.songs)
      guard !songs.isEmpty else {
        throw MusicKitNoSongsMatchedException()
      }

      let playlist = try await MusicLibrary.shared.createPlaylist(
        name: request.name,
        description: request.description,
        authorDisplayName: request.appName,
        items: songs
      )

      return [
        "id": playlist.id.rawValue,
        "url": playlist.url?.absoluteString
      ]
    }
  }

  @available(iOS 16.0, *)
  private func catalogSongs(for requestedSongs: [CosmicQueueMusicKitSong]) async throws -> [Song] {
    var matchedSongs: [Song] = []

    for requestedSong in requestedSongs {
      let searchTerm = [requestedSong.title, requestedSong.artist]
        .map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }
        .filter { !$0.isEmpty }
        .joined(separator: " ")

      guard !searchTerm.isEmpty else {
        continue
      }

      var searchRequest = MusicCatalogSearchRequest(term: searchTerm, types: [Song.self])
      searchRequest.limit = 1

      let response = try await searchRequest.response()
      if let song = response.songs.first {
        matchedSongs.append(song)
      }
    }

    return matchedSongs
  }
}

internal final class MusicKitUnavailableException: Exception, @unchecked Sendable {
  override var reason: String {
    "Apple Music playlist creation requires iOS 16 or later."
  }
}

internal final class MusicKitAuthorizationException: GenericException<String>, @unchecked Sendable {
  override var reason: String {
    "Apple Music authorization was not granted. Current status: \(param)."
  }
}

internal final class MusicKitNoSongsMatchedException: Exception, @unchecked Sendable {
  override var reason: String {
    "No generated playlist songs could be matched in the Apple Music catalog."
  }
}

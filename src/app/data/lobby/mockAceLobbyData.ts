import type { LobbyCategory } from '../getLobbyGames'
import mockAceLobbyDataJson from './mockAceLobbyData.json'

/** Source: tmp/ace saved www.ace.com lobby HTML. */
const mockAceLobbyData = mockAceLobbyDataJson satisfies { categories: LobbyCategory[] }

export default mockAceLobbyData

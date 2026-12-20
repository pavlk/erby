module PreseededCities exposing (cities25)

import Registry
import Types exposing (Place)

city :
    { name : String
    , region : String
    , lat : Float
    , lon : Float
    , file : String
    , flagFile : String
    , wikiTitle : String
    , primary : String
    , secondary : String
    , code : String
    , idNositel : Int
    }
    -> Place
city c =
    { name = c.name
    , region = c.region
    , lat = c.lat
    , lon = c.lon
    , file = c.file
    , flagFile = c.flagFile
    , wikiUrl = Just ("https://" ++ "sk.wikipedia.org" ++ "/wiki/" ++ c.wikiTitle)
    , isTown = True
    , tier = Just "city"
    , localPath = Nothing
    , fallbackDataUri = Nothing
    , idNositel = Just c.idNositel
    , coatQuality = Just "good"
    }

cities25 : List Place
cities25 =
    [ city { name = "Bratislava", region = "Bratislavský kraj", lat = 48.1486, lon = 17.1077, file = "Coat of Arms of Bratislava.svg", flagFile = "Flag of Bratislava.svg", wikiTitle = "Bratislava", primary = "#d32f2f", secondary = "#ffffff", code = "BA", idNositel = 229 }
    , city { name = "Košice", region = "Košický kraj", lat = 48.7164, lon = 21.2611, file = "Coat of Arms of Košice.svg", flagFile = "Flag of Košice.svg", wikiTitle = "Košice", primary = "#1565c0", secondary = "#fbc02d", code = "KE", idNositel = 3250 }
    , city { name = "Prešov", region = "Prešovský kraj", lat = 48.9984, lon = 21.2339, file = "Coat of Arms of Prešov.svg", flagFile = "Flag of Prešov.svg", wikiTitle = "Prešov", primary = "#c62828", secondary = "#ffffff", code = "PO", idNositel = 1938 }
    , city { name = "Žilina", region = "Žilinský kraj", lat = 49.2231, lon = 18.7394, file = "Coat of Arms of Žilina.svg", flagFile = "Flag of Žilina.svg", wikiTitle = "Žilina", primary = "#2e7d32", secondary = "#fbc02d", code = "ZA", idNositel = 2875 }
    , city { name = "Banská Bystrica", region = "Banskobystrický kraj", lat = 48.7395, lon = 19.1535, file = "Coat of Arms of Banská Bystrica.svg", flagFile = "Flag of Banská Bystrica.svg", wikiTitle = "Banská Bystrica", primary = "#c62828", secondary = "#ffffff", code = "BB", idNositel = 89 }
    , city { name = "Nitra", region = "Nitriansky kraj", lat = 48.3069, lon = 18.0864, file = "Coat of Arms of Nitra.svg", flagFile = "Flag of Nitra.svg", wikiTitle = "Nitra", primary = "#1565c0", secondary = "#ffffff", code = "NR", idNositel = 1621 }
    , city { name = "Trnava", region = "Trnavský kraj", lat = 48.3774, lon = 17.5872, file = "Coat of Arms of Trnava.svg", flagFile = "Flag of Trnava.svg", wikiTitle = "Trnava", primary = "#1565c0", secondary = "#fbc02d", code = "TT", idNositel = 2539 }
    , city { name = "Trenčín", region = "Trenčiansky kraj", lat = 48.8945, lon = 18.0444, file = "Coat of Arms of Trenčín.svg", flagFile = "Flag of Trenčín.svg", wikiTitle = "Trenčín", primary = "#c62828", secondary = "#ffffff", code = "TN", idNositel = 2517 }
    , city { name = "Martin", region = "Žilinský kraj", lat = 49.0636, lon = 18.9214, file = "Coat of Arms of Martin.svg", flagFile = "Flag of Martin.svg", wikiTitle = "Martin_(mesto_na_Slovensku)", primary = "#1565c0", secondary = "#ffffff", code = "MT", idNositel = 1432 }
    , city { name = "Poprad", region = "Prešovský kraj", lat = 49.0614, lon = 20.2979, file = "Coat of Arms of Poprad.svg", flagFile = "Flag of Poprad.svg", wikiTitle = "Poprad", primary = "#1565c0", secondary = "#ffffff", code = "PP", idNositel = 1892 }
    , city { name = "Prievidza", region = "Trenčiansky kraj", lat = 48.7745, lon = 18.6275, file = "Coat of Arms of Prievidza.svg", flagFile = "Flag of Prievidza.svg", wikiTitle = "Prievidza", primary = "#1565c0", secondary = "#fbc02d", code = "PD", idNositel = 1945 }
    , city { name = "Zvolen", region = "Banskobystrický kraj", lat = 48.5744, lon = 19.1532, file = "Coat of Arms of Zvolen.svg", flagFile = "Flag of Zvolen.svg", wikiTitle = "Zvolen", primary = "#c62828", secondary = "#ffffff", code = "ZV", idNositel = 2856 }
    , city { name = "Považská Bystrica", region = "Trenčiansky kraj", lat = 49.1215, lon = 18.4217, file = "Coat of Arms of Považská Bystrica.svg", flagFile = "Flag of Považská Bystrica.svg", wikiTitle = "Považská Bystrica", primary = "#1565c0", secondary = "#ffffff", code = "PB", idNositel = 1906 }
    , city { name = "Michalovce", region = "Košický kraj", lat = 48.7543, lon = 21.9195, file = "Coat of Arms of Michalovce.svg", flagFile = "Flag of Michalovce.svg", wikiTitle = "Michalovce", primary = "#1565c0", secondary = "#fbc02d", code = "MI", idNositel = 1471 }
    , city { name = "Nové Zámky", region = "Nitriansky kraj", lat = 47.9854, lon = 18.1619, file = "Coat of Arms of Nové Zámky.svg", flagFile = "Flag of Nové Zámky.svg", wikiTitle = "Nové Zámky", primary = "#c62828", secondary = "#ffffff", code = "NZ", idNositel = 1665 }
    , city { name = "Spišská Nová Ves", region = "Košický kraj", lat = 48.9446, lon = 20.5615, file = "Coat of Arms of Spišská Nová Ves.svg", flagFile = "Flag of Spišská Nová Ves.svg", wikiTitle = "Spišská Nová Ves", primary = "#1565c0", secondary = "#ffffff", code = "SN", idNositel = 2248 }
    , city { name = "Komárno", region = "Nitriansky kraj", lat = 47.7636, lon = 18.1226, file = "Coat of Arms of Komárno.svg", flagFile = "Flag of Komárno.svg", wikiTitle = "Komárno", primary = "#c62828", secondary = "#fbc02d", code = "KN", idNositel = 1094 }
    , city { name = "Humenné", region = "Prešovský kraj", lat = 48.9371, lon = 21.9163, file = "Coat of Arms of Humenné.svg", flagFile = "Flag of Humenné.svg", wikiTitle = "Humenné", primary = "#1565c0", secondary = "#ffffff", code = "HE", idNositel = 771 }
    , city { name = "Levice", region = "Nitriansky kraj", lat = 48.2156, lon = 18.6071, file = "Coat of Arms of Levice.svg", flagFile = "Flag of Léva (1941).svg", wikiTitle = "Levice_(Slovensko)", primary = "#c62828", secondary = "#ffffff", code = "LV", idNositel = 1272 }
    , city { name = "Bardejov", region = "Prešovský kraj", lat = 49.2918, lon = 21.2727, file = "Coat of Arms of Bardejov.svg", flagFile = "Flag of Bardejov.svg", wikiTitle = "Bardejov", primary = "#1565c0", secondary = "#fbc02d", code = "BJ", idNositel = 105 }
    , city { name = "Liptovský Mikuláš", region = "Žilinský kraj", lat = 49.0806, lon = 19.6222, file = "Coat of Arms of Liptovský Mikuláš.svg", flagFile = "Flag of Liptovský Mikuláš.svg", wikiTitle = "Liptovský Mikuláš", primary = "#1565c0", secondary = "#ffffff", code = "LM", idNositel = 1308 }
    , city { name = "Lučenec", region = "Banskobystrický kraj", lat = 48.3325, lon = 19.6671, file = "Coat of Arms of Lučenec.svg", flagFile = "Lucenec-lucenec-flag.svg", wikiTitle = "Lučenec", primary = "#1565c0", secondary = "#fbc02d", code = "LC", idNositel = 1344 }
    , city { name = "Piešťany", region = "Trnavský kraj", lat = 48.5948, lon = 17.8259, file = "Coat of Arms of Piešťany.svg", flagFile = "Flag of Piešťany.svg", wikiTitle = "Piešťany", primary = "#1565c0", secondary = "#ffffff", code = "PN", idNositel = 1811 }
    , city { name = "Ružomberok", region = "Žilinský kraj", lat = 49.0748, lon = 19.3075, file = "Coat of Arms of Ružomberok.svg", flagFile = "Flag of Ružomberok.svg", wikiTitle = "Ružomberok", primary = "#c62828", secondary = "#ffffff", code = "RK", idNositel = 2075 }
    , city { name = "Topoľčany", region = "Nitriansky kraj", lat = 48.5636, lon = 18.1671, file = "Coat of Arms of Topoľčany.svg", flagFile = "Flag of Topoľčany.svg", wikiTitle = "Topoľčany", primary = "#c62828", secondary = "#fbc02d", code = "TO", idNositel = 2495 }
    ]


from __future__ import annotations

import json
import re
import urllib.error
import urllib.request
from datetime import datetime, timezone

from domain.entities import Candidate
from domain.rubric import SPANISH_LATAM_COUNTRIES, COUNTRY_FLAGS

_GQL_ENDPOINT = "https://api.producthunt.com/v2/api/graphql"

# Topics/tags Product Hunt uses for LATAM
_LATAM_TOPICS = ["latin-america", "latinoamerica", "latam", "mexico", "colombia",
                 "argentina", "chile", "peru", "startup-latam"]

# Fallback: country names in post text
_LATAM_COUNTRY_WORDS = list(SPANISH_LATAM_COUNTRIES.keys()) + [
    "latam", "latin america", "latinoamerica", "hispanic", "latinx",
]

_QUERY = """
query($topic: String!, $after: String) {
  topic(slug: $topic) {
    posts(first: 50, after: $after, order: NEWEST) {
      pageInfo { hasNextPage endCursor }
      edges {
        node {
          id
          name
          tagline
          description
          url
          website
          createdAt
          votesCount
          makers { name headline }
          thumbnail { url }
          topics { edges { node { slug } } }
        }
      }
    }
  }
}
"""


def _mentions_latam(text: str) -> str | None:
    lower = text.lower()
    for word in _LATAM_COUNTRY_WORDS:
        if word.lower() in lower:
            return word
    return None


def _resolve_country(text: str) -> tuple[str, str]:
    lower = text.lower()
    for country, code in SPANISH_LATAM_COUNTRIES.items():
        if country.lower() in lower:
            return country, code
    return "Latin America", "MX"  # generic LATAM fallback


class ProductHuntSource:
    def __init__(self, api_token: str) -> None:
        self._token = api_token.strip()

    @property
    def name(self) -> str:
        return "Product Hunt"

    def fetch(self) -> list[Candidate]:
        if not self._token:
            return []
        seen: set[str] = set()
        candidates: list[Candidate] = []
        for topic in _LATAM_TOPICS:
            for post in self._fetch_topic(topic):
                if post["id"] in seen:
                    continue
                seen.add(post["id"])
                candidate = self._to_candidate(post)
                if candidate:
                    candidates.append(candidate)
        return candidates

    def _fetch_topic(self, topic: str) -> list[dict]:
        posts: list[dict] = []
        cursor: str | None = None
        for _ in range(3):  # max 3 pages per topic
            result = self._gql(_QUERY, {"topic": topic, "after": cursor})
            topic_data = (result.get("data") or {}).get("topic")
            if not topic_data:
                break
            page = topic_data.get("posts") or {}
            for edge in page.get("edges") or []:
                node = edge.get("node")
                if node:
                    posts.append(node)
            info = page.get("pageInfo") or {}
            if not info.get("hasNextPage"):
                break
            cursor = info.get("endCursor")
        return posts

    def _gql(self, query: str, variables: dict) -> dict:
        payload = json.dumps({"query": query, "variables": variables}).encode("utf-8")
        request = urllib.request.Request(
            _GQL_ENDPOINT,
            data=payload,
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self._token}",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(request, timeout=30) as response:
                return json.loads(response.read().decode("utf-8"))
        except Exception:
            return {}

    def _to_candidate(self, post: dict) -> Candidate | None:
        text = " ".join(filter(None, [
            post.get("name"), post.get("tagline"), post.get("description"),
        ]))
        if not _mentions_latam(text):
            return None

        country, country_code = _resolve_country(text)
        name = post.get("name") or "Unknown"
        slug = re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")

        topics = [
            edge["node"]["slug"]
            for edge in (post.get("topics") or {}).get("edges", [])
            if edge.get("node")
        ]

        return Candidate(
            id=f"ph-{post.get('id') or slug}",
            name=name,
            one_liner=post.get("tagline") or "",
            description=post.get("description") or post.get("tagline") or "",
            website=post.get("website") or post.get("url") or "",
            country=country,
            country_code=country_code,
            flag=COUNTRY_FLAGS.get(country_code, "🌎"),
            sectors=topics[:3],
            stage="early",
            team_size=len(post.get("makers") or []),
            status="Active",
            is_hiring=False,
            source=self.name,
            source_detail=f"PH · {post.get('votesCount', 0)} votos",
            source_url=post.get("url") or "",
            logo_url=(post.get("thumbnail") or {}).get("url") or "",
            ingested_at=datetime.now(timezone.utc).isoformat(),
        )

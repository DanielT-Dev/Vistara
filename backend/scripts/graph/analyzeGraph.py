
import json
from pathlib import Path

import networkx as nx
import community as community_louvain

ROOT = Path(__file__).resolve().parents[2]

GRAPH_PATH = ROOT / "data" / "paintings-graph.json"
OUTPUT_PATH = ROOT / "data" / "graph-analysis.json"


def main():
    with open(GRAPH_PATH, "r", encoding="utf-8") as file:
        data = json.load(file)

    graph = nx.Graph()

    for node in data["nodes"]:
        graph.add_node(
            node["id"],
            title=node.get("title"),
            artist=node.get("artist"),
        )

    for link in data["links"]:
        graph.add_edge(
            link["source"],
            link["target"],
            weight=float(link.get("weight", 0)),
        )

    if graph.number_of_nodes() == 0:
        print("The graph is empty.")
        return

    degree_centrality = nx.degree_centrality(graph)

    weighted_degree = dict(
        graph.degree(weight="weight")
    )

    components = list(nx.connected_components(graph))

    analysis = {
        "statistics": {
            "nodes": graph.number_of_nodes(),
            "edges": graph.number_of_edges(),
            "density": nx.density(graph),
            "connectedComponents": len(components),
            "largestComponentSize": max(
                (len(component) for component in components),
                default=0,
            ),
            "averageDegree": (
                sum(dict(graph.degree()).values())
                / graph.number_of_nodes()
            ),
        },
        "nodes": {},
        "communities": {},
        "modularity": None,
    }

    if graph.number_of_edges() > 0:
        partition = community_louvain.best_partition(
            graph,
            weight="weight",
            random_state=42,
        )

        modularity = community_louvain.modularity(
            partition,
            graph,
            weight="weight",
        )

        analysis["modularity"] = modularity

        for node_id, community_id in partition.items():
            analysis["communities"].setdefault(
                str(community_id), []
            ).append(node_id)

    for node_id, attributes in graph.nodes(data=True):
        analysis["nodes"][node_id] = {
            "title": attributes.get("title"),
            "artist": attributes.get("artist"),
            "degree": graph.degree(node_id),
            "degreeCentrality": degree_centrality[node_id],
            "weightedDegree": weighted_degree[node_id],
        }

    with open(OUTPUT_PATH, "w", encoding="utf-8") as file:
        json.dump(analysis, file, indent=2, ensure_ascii=False)

    print("Graph analysis completed.")
    print(json.dumps(analysis["statistics"], indent=2))
    print(f"Modularity: {analysis['modularity']}")
    print(f"Results saved to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()

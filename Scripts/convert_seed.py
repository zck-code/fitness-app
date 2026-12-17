#!/usr/bin/env python3
"""把用户食物营养库转换为 App 内置种子：键名映射为英文模型字段，保留全部来源文本。"""
import json
import sys
from pathlib import Path

SRC = Path(sys.argv[1]) if len(sys.argv) > 1 else Path.home() / "Downloads/健身App_食物营养库_含热量蛋白脂肪碳水.json"
DST = Path(__file__).resolve().parent.parent / "FitnessApp/Resources/foods_seed.json"

KEYS = {
    "id": "seedID",
    "食物名称": "name",
    "食物分类": "category",
    "热量_kcal每100g": "caloriesPer100g",
    "蛋白质_g每100g": "proteinPer100g",
    "脂肪_g每100g": "fatPer100g",
    "碳水化合物_g每100g": "carbsPer100g",
    "计量状态": "measureState",
    "数据可信度": "credibility",
    "口径说明": "sourceNote",
    "参考来源": "referenceSource",
    "来源URL": "sourceURL",
    "宏量数据状态": "macroStatus",
    "宏量数据说明": "macroNote",
}

def num(v):
    if isinstance(v, str):
        return float(v.strip())
    return float(v)

def main():
    raw = json.loads(SRC.read_text(encoding="utf-8"))
    out = []
    for item in raw:
        row = {}
        for src_key, dst_key in KEYS.items():
            v = item[src_key]
            if dst_key.endswith("Per100g"):
                v = num(v)
            row[dst_key] = v
        out.append(row)
    DST.parent.mkdir(parents=True, exist_ok=True)
    DST.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"wrote {len(out)} -> {DST}")

if __name__ == "__main__":
    main()

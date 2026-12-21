import unittest
import json
from pathlib import Path
from tools.validate_checkpoint import validate

class CheckpointTests(unittest.TestCase):
    def setUp(self):
        self.data = json.loads(Path("state/current_run.json").read_text())
    def test_initial(self):
        self.assertEqual(validate(self.data), [])
    def test_missing(self):
        del self.data["next_action"]
        self.assertTrue(validate(self.data))
    def test_sequence(self):
        self.data["sequence"] = -1
        self.assertTrue(validate(self.data))
    def test_false_active(self):
        self.data["status"] = "active"
        self.assertTrue(validate(self.data))
    def test_max_depth(self):
        self.data["position"].update(dungeon_level=12, max_dungeon_level=8)
        self.assertTrue(validate(self.data))
    def test_hp(self):
        self.data["stats"].update(hp=90, hp_max=80)
        self.assertTrue(validate(self.data))
    def test_active(self):
        self.data.update(status="active",sequence=1,run_id="example-test-only",observed_at="2026-12-21T07:00:00Z",checkpointed_at="2026-12-21T07:01:00Z")
        self.data["game"].update(server="test",variant="vanilla",version="3.6.7",character="fixture")
        self.data["stats"].update(hp=10,hp_max=15)
        self.assertEqual(validate(self.data), [])
    def test_unknown_values(self):
        self.data["position"]["turn"]="unknown"
        self.assertTrue(validate(self.data))

if __name__ == "__main__":
    unittest.main()

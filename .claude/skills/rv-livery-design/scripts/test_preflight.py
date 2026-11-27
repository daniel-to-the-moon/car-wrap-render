"""Synthetic cases only; links in fixtures do not establish legal compliance."""
import unittest
from preflight import check


class Preflight(unittest.TestCase):
    complete = dict(stage="first_registration", jurisdiction="中国大陆 / 示例所在地",
                    vehicle_model="SYNTHETIC-RV", vehicle_class="旅居车",
                    evidence=[dict(authority="Mock authority", url="https://example.org/",
                                   scope="Synthetic only", checked_on="2025-01-01", finding="fixture")],
                    protected_zones_clear=True, resembles_reserved_livery=False,
                    finish_reviewed=True, rights_reviewed=True, area_required=False)

    def test_known_similarity_stops_even_concept_delivery_as_eligible(self):
        self.assertEqual(check(dict(stage="concept", resembles_reserved_livery=True))["status"], "blocked")

    def test_blocked_lamp(self):
        self.assertEqual(check(dict(self.complete, protected_zones_clear=False))["status"], "blocked")

    def test_ordinary_orange_is_not_automatically_illegal(self):
        self.assertEqual(check(dict(stage="registered_wrap", color="orange",
                                    resembles_reserved_livery=None))["status"], "hold")

    def test_pixel_area_is_not_measured_panels(self):
        a = dict(method="image_pixels", denominator_m2=12, covered_m2=3, denominator_rule="fixture")
        self.assertIn("measured_panel_area", check(dict(self.complete, area_required=True, area=a))["missing"])

    def test_unknown_jurisdiction_or_area_cannot_be_ready(self):
        a = check(dict(self.complete, jurisdiction="登记地待核实", area_required=None))
        self.assertEqual(a["status"], "hold")
        self.assertEqual(a["missing"], ["jurisdiction", "area_required"])

    def test_complete_never_reports_approval(self):
        self.assertEqual(check(self.complete)["status"], "ready_for_signoff")

    def test_concept_without_paperwork_is_allowed(self):
        self.assertEqual(check({"stage": "concept"})["status"], "concept")

    def test_missing_vehicle_model_holds(self):
        self.assertIn("vehicle_model", check(dict(self.complete, vehicle_model=None))["missing"])


if __name__ == "__main__":
    unittest.main()

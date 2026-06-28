#!/usr/bin/env python3
"""
EuroBots Backend API Test Suite
Tests all /api/solicitudes endpoints with comprehensive validation scenarios.
"""

import requests
import json
import uuid
from typing import Dict, Any, Optional

# Base URL - using localhost for testing as per requirements
BASE_URL = "http://localhost:3000"
API_BASE = f"{BASE_URL}/api"

class EuroBotsAPITester:
    def __init__(self):
        self.session = requests.Session()
        self.test_results = []
        self.created_ids = []  # Track IDs for cleanup
        
    def log_result(self, test_name: str, success: bool, details: str):
        """Log test results for reporting"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = f"{status} | {test_name}: {details}"
        self.test_results.append((test_name, success, details))
        print(result)
        
    def make_request(self, method: str, endpoint: str, data: Optional[Dict] = None, params: Optional[Dict] = None) -> tuple:
        """Make HTTP request and return (response, success)"""
        try:
            url = f"{API_BASE}{endpoint}"
            if method.upper() == 'GET':
                response = self.session.get(url, params=params, timeout=10)
            elif method.upper() == 'POST':
                response = self.session.post(url, json=data, timeout=10)
            elif method.upper() == 'PUT':
                response = self.session.put(url, json=data, timeout=10)
            elif method.upper() == 'DELETE':
                response = self.session.delete(url, params=params, timeout=10)
            else:
                print(f"Unsupported method: {method}")
                return None, False
                
            return response, True
        except requests.exceptions.RequestException as e:
            print(f"Request error: {method} {url} - {e}")
            return None, False
        except Exception as e:
            print(f"Unexpected error: {e}")
            return None, False

    def test_get_solicitudes(self):
        """Test GET /api/solicitudes - List all bot requests"""
        print("\n🔍 Testing GET /api/solicitudes...")
        
        response, success = self.make_request('GET', '/solicitudes')
        if not success or not response:
            self.log_result("GET solicitudes", False, "Request failed")
            return False
            
        if response.status_code == 200:
            try:
                data = response.json()
                if data.get('success') and 'data' in data:
                    self.log_result("GET solicitudes", True, f"Retrieved {len(data['data'])} solicitudes")
                    return True
                else:
                    self.log_result("GET solicitudes", False, f"Invalid response structure: {data}")
                    return False
            except json.JSONDecodeError:
                self.log_result("GET solicitudes", False, "Invalid JSON response")
                return False
        else:
            self.log_result("GET solicitudes", False, f"HTTP {response.status_code}: {response.text}")
            return False

    def test_post_valid_requests(self):
        """Test POST /api/solicitudes with valid requests"""
        print("\n📝 Testing POST /api/solicitudes with valid data...")
        
        # Test EuroFutbol request (no categories needed)
        test_data = {
            "nick": "testuser",
            "canal": "#testcanal",
            "servicio": "EuroFutbol"
        }
        
        response, success = self.make_request('POST', '/solicitudes', test_data)
        if success and response is not None and response.status_code == 201:
            data = response.json()
            if data.get('success') and 'data' in data:
                request_id = data['data'].get('id')
                if request_id:
                    self.created_ids.append(request_id)
                self.log_result("POST valid EuroFutbol", True, f"Created solicitud: {request_id}")
            else:
                self.log_result("POST valid EuroFutbol", False, f"Invalid response: {data}")
        else:
            self.log_result("POST valid EuroFutbol", False, f"HTTP {response.status_code if response else 'None'}: {response.text if response else 'No response'}")
            
        # Test EuroNoticias with categories
        test_data_noticias = {
            "nick": "newsuser",
            "canal": "#newschannel",
            "servicio": "EuroNoticias",
            "categorias": ["Deportes", "Tecnología"]
        }
        
        response, success = self.make_request('POST', '/solicitudes', test_data_noticias)
        if success and response is not None and response.status_code == 201:
            data = response.json()
            if data.get('success') and 'data' in data:
                request_id = data['data'].get('id')
                if request_id:
                    self.created_ids.append(request_id)
                self.log_result("POST valid EuroNoticias", True, f"Created with categories: {request_id}")
            else:
                self.log_result("POST valid EuroNoticias", False, f"Invalid response: {data}")
        else:
            self.log_result("POST valid EuroNoticias", False, f"HTTP {response.status_code if response else 'None'}")

    def test_win_stats_prohibition(self):
        """Test Win-Stats prohibition check"""
        print("\n🚫 Testing Win-Stats prohibition...")
        
        test_cases = [
            {"botActual": "Win-Stats", "description": "exact match"},
            {"botActual": "win-stats", "description": "lowercase"},
            {"botActual": "WinStats", "description": "no hyphen"},
            {"botActual": "winstats", "description": "lowercase no hyphen"}
        ]
        
        for case in test_cases:
            test_data = {
                "nick": f"testuser_{case['description'].replace(' ', '_')}",
                "canal": "#testcanal", 
                "servicio": "EuroJuegos",
                "botActual": case["botActual"]
            }
            
            response, success = self.make_request('POST', '/solicitudes', test_data)
            
            if success and response is not None:
                if response.status_code == 409:
                    try:
                        data = response.json()
                        if data.get('prohibited') is True:
                            self.log_result(f"Win-Stats prohibition ({case['description']})", True, "Correctly blocked with 409")
                        else:
                            self.log_result(f"Win-Stats prohibition ({case['description']})", False, f"Missing prohibited flag: {data}")
                    except json.JSONDecodeError:
                        self.log_result(f"Win-Stats prohibition ({case['description']})", False, "Invalid JSON in response")
                else:
                    self.log_result(f"Win-Stats prohibition ({case['description']})", False, f"Expected 409, got {response.status_code}")
            else:
                self.log_result(f"Win-Stats prohibition ({case['description']})", False, "Request failed or no response")

    def test_euro_noticias_validation(self):
        """Test EuroNoticias requires categories"""
        print("\n📰 Testing EuroNoticias category validation...")
        
        test_data = {
            "nick": "newsuser",
            "canal": "#newstest",
            "servicio": "EuroNoticias"
            # No categorias provided
        }
        
        response, success = self.make_request('POST', '/solicitudes', test_data)
        if success and response is not None and response.status_code == 400:
            data = response.json()
            if "categoría" in data.get('error', '').lower():
                self.log_result("EuroNoticias requires categories", True, "Correctly requires categories")
            else:
                self.log_result("EuroNoticias requires categories", False, f"Wrong error message: {data.get('error')}")
        else:
            self.log_result("EuroNoticias requires categories", False, f"Expected 400, got {response.status_code if response else 'None'}")

    def test_channel_format_validation(self):
        """Test channel # format validation"""
        print("\n# Testing channel format validation...")
        
        test_cases = [
            {"canal": "nochannel", "should_fail": True, "description": "missing #"},
            {"canal": "#", "should_fail": True, "description": "only #"},
            {"canal": "#validchannel", "should_fail": False, "description": "valid format"}
        ]
        
        for case in test_cases:
            test_data = {
                "nick": "testuser",
                "canal": case["canal"],
                "servicio": "EuroJuegos"
            }
            
            response, success = self.make_request('POST', '/solicitudes', test_data)
            if case["should_fail"]:
                if success and response is not None and response.status_code == 400:
                    self.log_result(f"Channel validation ({case['description']})", True, "Correctly rejected invalid format")
                else:
                    self.log_result(f"Channel validation ({case['description']})", False, f"Should have failed with 400, got {response.status_code if response else 'None'}")
            else:
                if success and response is not None and response.status_code == 201:
                    data = response.json()
                    request_id = data.get('data', {}).get('id')
                    if request_id:
                        self.created_ids.append(request_id)
                    self.log_result(f"Channel validation ({case['description']})", True, "Valid format accepted")
                else:
                    self.log_result(f"Channel validation ({case['description']})", False, f"Valid format rejected: {response.status_code if response else 'None'}")

    def test_duplicate_prevention(self):
        """Test duplicate request prevention"""
        print("\n🔄 Testing duplicate request prevention...")
        
        # First create a request
        test_data = {
            "nick": "duplicateuser",
            "canal": "#duplicatetest",
            "servicio": "EuroTube"
        }
        
        # First request should succeed
        response1, success1 = self.make_request('POST', '/solicitudes', test_data)
        if success1 and response1 and response1.status_code == 201:
            data = response1.json()
            request_id = data.get('data', {}).get('id')
            if request_id:
                self.created_ids.append(request_id)
            self.log_result("Duplicate prevention - first request", True, "Initial request created")
            
            # Second identical request should fail
            response2, success2 = self.make_request('POST', '/solicitudes', test_data)
            if success2 and response2 is not None and response2.status_code == 409:
                self.log_result("Duplicate prevention - second request", True, "Duplicate correctly blocked with 409")
            else:
                self.log_result("Duplicate prevention - second request", False, f"Expected 409, got {response2.status_code if response2 else 'None'}")
        else:
            self.log_result("Duplicate prevention - first request", False, "Initial request failed")

    def test_put_status_update(self):
        """Test PUT /api/solicitudes - Update status"""
        print("\n✏️ Testing PUT /api/solicitudes status updates...")
        
        # First create a request to update
        test_data = {
            "nick": "updateuser",
            "canal": "#updatetest", 
            "servicio": "EuroJuegos"
        }
        
        response, success = self.make_request('POST', '/solicitudes', test_data)
        if success and response is not None and response.status_code == 201:
            data = response.json()
            request_id = data.get('data', {}).get('id')
            if request_id:
                self.created_ids.append(request_id)
                
                # Test valid status update
                update_data = {"id": request_id, "estado": "Aceptado"}
                update_response, update_success = self.make_request('PUT', '/solicitudes', update_data)
                
                if update_success and update_response and update_response.status_code == 200:
                    update_result = update_response.json()
                    if update_result.get('success'):
                        self.log_result("PUT status update - valid", True, "Status updated to Aceptado")
                    else:
                        self.log_result("PUT status update - valid", False, f"Update failed: {update_result}")
                else:
                    self.log_result("PUT status update - valid", False, f"HTTP {update_response.status_code if update_response else 'None'}")
                
                # Test invalid status
                invalid_update = {"id": request_id, "estado": "InvalidStatus"}
                invalid_response, invalid_success = self.make_request('PUT', '/solicitudes', invalid_update)
                
                if invalid_success and invalid_response is not None and invalid_response.status_code == 400:
                    self.log_result("PUT status update - invalid", True, "Invalid status correctly rejected")
                else:
                    self.log_result("PUT status update - invalid", False, f"Should reject invalid status, got {invalid_response.status_code if invalid_response else 'None'}")
            else:
                self.log_result("PUT status update - setup", False, "No ID in create response")
        else:
            self.log_result("PUT status update - setup", False, "Failed to create test request")

    def test_delete_request(self):
        """Test DELETE /api/solicitudes"""
        print("\n🗑️ Testing DELETE /api/solicitudes...")
        
        # Create a request to delete
        test_data = {
            "nick": "deleteuser",
            "canal": "#deletetest",
            "servicio": "EuroFutbol"
        }
        
        response, success = self.make_request('POST', '/solicitudes', test_data)
        if success and response is not None and response.status_code == 201:
            data = response.json()
            request_id = data.get('data', {}).get('id')
            if request_id:
                # Test successful delete
                delete_response, delete_success = self.make_request('DELETE', '/solicitudes', params={'id': request_id})
                
                if delete_success and delete_response and delete_response.status_code == 200:
                    delete_result = delete_response.json()
                    if delete_result.get('success'):
                        self.log_result("DELETE request - valid", True, "Request successfully deleted")
                        # Remove from cleanup list since it's already deleted
                        if request_id in self.created_ids:
                            self.created_ids.remove(request_id)
                    else:
                        self.log_result("DELETE request - valid", False, f"Delete failed: {delete_result}")
                else:
                    self.log_result("DELETE request - valid", False, f"HTTP {delete_response.status_code if delete_response else 'None'}")
                    
                # Test delete non-existent ID
                fake_id = str(uuid.uuid4())
                fake_delete_response, fake_delete_success = self.make_request('DELETE', '/solicitudes', params={'id': fake_id})
                
                if fake_delete_success and fake_delete_response is not None and fake_delete_response.status_code == 404:
                    self.log_result("DELETE request - non-existent", True, "Non-existent ID correctly returns 404")
                else:
                    self.log_result("DELETE request - non-existent", False, f"Should return 404, got {fake_delete_response.status_code if fake_delete_response else 'None'}")
            else:
                self.log_result("DELETE request - setup", False, "No ID in create response")
        else:
            self.log_result("DELETE request - setup", False, "Failed to create test request")

    def cleanup_test_data(self):
        """Clean up any created test data"""
        print("\n🧹 Cleaning up test data...")
        for request_id in self.created_ids:
            try:
                response, success = self.make_request('DELETE', '/solicitudes', params={'id': request_id})
                if success and response is not None and response.status_code == 200:
                    print(f"Cleaned up request: {request_id}")
                else:
                    print(f"Failed to clean up request: {request_id}")
            except Exception as e:
                print(f"Cleanup error for {request_id}: {e}")

    def run_all_tests(self):
        """Run comprehensive test suite"""
        print("🚀 Starting EuroBots API Test Suite")
        print("=" * 60)
        
        try:
            # Test all endpoints and scenarios
            self.test_get_solicitudes()
            self.test_post_valid_requests()
            self.test_win_stats_prohibition()
            self.test_euro_noticias_validation()
            self.test_channel_format_validation()
            self.test_duplicate_prevention()
            self.test_put_status_update()
            self.test_delete_request()
            
        finally:
            # Always cleanup
            self.cleanup_test_data()
            
        # Print summary
        print("\n" + "=" * 60)
        print("🏁 TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for _, success, _ in self.test_results if success)
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%" if total > 0 else "No tests run")
        
        if total - passed > 0:
            print(f"\n❌ Failed Tests:")
            for test_name, success, details in self.test_results:
                if not success:
                    print(f"  • {test_name}: {details}")
        
        return passed == total

if __name__ == "__main__":
    tester = EuroBotsAPITester()
    success = tester.run_all_tests()
    exit(0 if success else 1)
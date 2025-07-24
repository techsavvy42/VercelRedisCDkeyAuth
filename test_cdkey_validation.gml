function test_cdkey_validation() {
    // Get system info and UDID
    var system_info = os_get_info();
    var udid = system_info[?"udid"];
    
    // Test with valid key
    var valid_key = "VALID-TEST-KEY";
    var response_valid = validate_cdkey(valid_key, udid);
    show_debug_message("Valid key test: " + string(response_valid));
    
    // Test with invalid key
    var invalid_key = "INVALID-KEY";
    var response_invalid = validate_cdkey(invalid_key, udid);
    show_debug_message("Invalid key test: " + string(response_invalid));
    
    // Test with used key
    var used_key = "ALREADY-USED-KEY";
    validate_cdkey(used_key, udid); // First use should succeed
    var response_used = validate_cdkey(used_key, udid); // Second use should fail
    show_debug_message("Used key test: " + string(response_used));
}

function validate_cdkey(cdkey, udid) {
    // Use Vercel URL in production, localhost for development
    var api_url = "https://tinygamesapi.vercel.app/api/validate";
    
    // For testing locally, uncomment this line:
    // api_url = "http://localhost:3000/api/validate";
    
    var url = api_url;
    var headers = [
        "Content-Type: application/json"
    ];
    
    var body = {
        "cdkey": cdkey,
        "udid": udid
    };
    
    var response = http_post(url, json_stringify(body), headers);
    var result = json_parse(response);
    
    if (result[?"valid"] == true) {
        return true;
    } else {
        show_debug_message("Validation error: " + string(result[?"error"]));
        return false;
    }
}
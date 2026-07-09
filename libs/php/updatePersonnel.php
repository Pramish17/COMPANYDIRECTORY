<?php

ini_set('display_errors', 'Off');
ini_set('log_errors', 'On');
error_reporting(E_ALL);

$executionStartTime = microtime(true);

include("config.php");

header('Content-Type: application/json; charset=UTF-8');
header('Access-Control-Allow-Origin: *');

try {

	$conn = new mysqli($cd_host, $cd_user, $cd_password, $cd_dbname, $cd_port, $cd_socket);

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "300";
	$output['status']['name'] = "Database connection failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;
}

// Validate input formats server-side (mirrors the pattern attributes in the
// form) so the API cannot be fed invalid values, even if called directly.

$firstName = trim($_REQUEST['firstName'] ?? '');
$lastName  = trim($_REQUEST['lastName'] ?? '');
$jobTitle  = trim($_REQUEST['jobTitle'] ?? '');
$email     = trim($_REQUEST['email'] ?? '');

$namePattern = "~^[A-Za-z][A-Za-z '.-]{0,49}$~";
$jobPattern  = "~^[A-Za-z0-9][A-Za-z0-9 '&./-]{0,49}$~";

$errors = [];
if (!preg_match($namePattern, $firstName))       { $errors[] = "first name"; }
if (!preg_match($namePattern, $lastName))        { $errors[] = "last name"; }
if (!preg_match($jobPattern, $jobTitle))         { $errors[] = "job title"; }
if (!filter_var($email, FILTER_VALIDATE_EMAIL))  { $errors[] = "email address"; }
if (!filter_var($_REQUEST['departmentID'] ?? '', FILTER_VALIDATE_INT)) { $errors[] = "department"; }

if (!empty($errors)) {

	$output['status']['code'] = "422";
	$output['status']['name'] = "Invalid input.";
	$output['status']['description'] = "Special characters are not allowed. Please check the " . implode(", ", $errors) . ".";
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

try {

	$query = $conn->prepare('UPDATE `personnel` SET `firstName` = ?, `lastName` = ?, `jobTitle` = ?, `email` = ?, `departmentID` = ? WHERE `id` = ?');

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "400";
	$output['status']['name'] = "SQL statement failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;
}

$query->bind_param("ssssii",
	$firstName,
	$lastName,
	$jobTitle,
	$email,
	$_REQUEST['departmentID'],
	$_REQUEST['id']
);

$query->execute();

$output['status']['code'] = "200";
$output['status']['name'] = "ok";
$output['status']['description'] = "success";
$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
$output['data'] = [];

echo json_encode($output);

mysqli_close($conn);

?>

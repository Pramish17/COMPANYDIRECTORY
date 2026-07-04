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

// Optional shared search term filters on the department name or its location.

$sql =
	'SELECT `d`.`id`, `d`.`name`, `d`.`locationID`, `l`.`name` AS `location`
	 FROM `department` `d`
	 LEFT JOIN `location` `l` ON (`l`.`id` = `d`.`locationID`)';

$params = [];
$types  = '';

if (!empty(trim($_REQUEST['search'] ?? ''))) {
	$sql     .= ' WHERE (`d`.`name` LIKE ? OR `l`.`name` LIKE ?)';
	$term     = '%' . trim($_REQUEST['search']) . '%';
	$params[] = $term;
	$params[] = $term;
	$types   .= 'ss';
}

$sql .= ' ORDER BY `d`.`name`';

try {

	$query = $conn->prepare($sql);

} catch (mysqli_sql_exception $e) {

	$output['status']['code'] = "400";
	$output['status']['name'] = "SQL statement failed.";
	$output['status']['description'] = $e->getMessage();
	$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
	$output['data'] = [];

	echo json_encode($output);

	exit;

}

if (!empty($params)) {
	$query->bind_param($types, ...$params);
}

$query->execute();

$result = $query->get_result();

$data = [];

while ($row = mysqli_fetch_assoc($result)) {

	array_push($data, $row);

}

$output['status']['code'] = "200";
$output['status']['name'] = "ok";
$output['status']['description'] = "success";
$output['status']['returnedIn'] = (microtime(true) - $executionStartTime) / 1000 . " ms";
$output['data'] = $data;

echo json_encode($output);

mysqli_close($conn);

?>
